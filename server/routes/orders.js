const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const { auth } = require('../middleware/auth');
const dataStore = require('../dataStore');

// Place order
router.post('/', auth, async (req, res) => {
  try {
    const { shippingAddress, paymentMethod = 'Cash on Delivery' } = req.body;

    if (!shippingAddress) {
      return res.status(400).json({ message: 'Shipping address is required.' });
    }

    const requiredFields = ['fullName', 'phone', 'street', 'city', 'state', 'pincode', 'country'];
    const missingFields = requiredFields.filter(f => !shippingAddress[f] || !shippingAddress[f].trim());
    if (missingFields.length > 0) {
      return res.status(400).json({ message: `Please fill in all required address fields: ${missingFields.join(', ')}` });
    }

    let cartItems = [];

    if (dataStore.isMongo()) {
      const cart = await Cart.findOne({ userId: req.user.id }).populate('items.productId');
      if (!cart || !cart.items || cart.items.length === 0) {
        return res.status(400).json({ message: 'Cart is empty' });
      }

      // Filter out any items where the product no longer exists
      cartItems = cart.items
        .filter(item => item && item.productId)
        .map(item => ({
          productId: item.productId._id,
          name: item.productId.name,
          quantity: item.quantity,
          price: item.productId.price
        }));

      if (cartItems.length === 0) {
        return res.status(400).json({ message: 'Cart items are invalid or no longer available' });
      }

      const totalAmount = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

      const order = new Order({
        userId: req.user.id,
        items: cartItems.map(i => ({ productId: i.productId, quantity: i.quantity, price: i.price })),
        shippingAddress,
        totalAmount,
        paymentMethod
      });

      await order.save();

      // Clear the cart
      cart.items = [];
      await cart.save();

      // Also record in local store for fallback consistency
      dataStore.createOrder({
        _id: order._id.toString(),
        userId: req.user.id,
        items: cartItems,
        shippingAddress,
        totalAmount,
        paymentMethod
      });

      return res.status(201).json(order);
    }

    // Local fallback store mode
    const cart = dataStore.getCart(req.user.id);
    if (!cart || !cart.items || cart.items.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    cartItems = cart.items
      .filter(item => item && item.productId)
      .map(item => ({
        productId: item.productId._id || item.productId.id,
        name: item.productId.name,
        quantity: item.quantity,
        price: item.productId.price
      }));

    if (cartItems.length === 0) {
      return res.status(400).json({ message: 'Cart items are invalid or no longer available' });
    }

    const totalAmount = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

    const order = dataStore.createOrder({
      userId: req.user.id,
      items: cartItems,
      shippingAddress,
      totalAmount,
      paymentMethod
    });

    dataStore.clearCart(req.user.id);

    res.status(201).json(order);
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ message: error.message || 'Server error creating order' });
  }
});

// Get user orders
router.get('/myorders', auth, async (req, res) => {
  try {
    if (dataStore.isMongo()) {
      const orders = await Order.find({ userId: req.user.id })
        .populate('items.productId')
        .sort({ createdAt: -1 });
      return res.json(orders);
    }

    const orders = dataStore.getUserOrders(req.user.id);
    res.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    const orders = dataStore.getUserOrders(req.user.id);
    res.json(orders);
  }
});

module.exports = router;
