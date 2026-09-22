const express = require('express');
const router = express.Router();
const Cart = require('../models/Cart');
const { auth } = require('../middleware/auth');
const dataStore = require('../dataStore');

// Helper to sanitize Mongoose cart
function sanitizeCart(cart) {
  if (!cart) return { items: [] };
  const plain = cart.toObject ? cart.toObject() : cart;
  if (plain.items) {
    // Filter out items where productId could not be found
    plain.items = plain.items.filter(item => item && item.productId);
  }
  return plain;
}

// Get user cart
router.get('/', auth, async (req, res) => {
  try {
    if (dataStore.isMongo()) {
      let cart = await Cart.findOne({ userId: req.user.id }).populate('items.productId');
      if (!cart) {
        cart = new Cart({ userId: req.user.id, items: [] });
        await cart.save();
      }
      return res.json(sanitizeCart(cart));
    }

    const cart = dataStore.getCart(req.user.id);
    res.json(cart);
  } catch (error) {
    console.error('Error getting cart:', error);
    const cart = dataStore.getCart(req.user.id);
    res.json(cart);
  }
});

// Add item to cart
router.post('/', auth, async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    if (!productId) {
      return res.status(400).json({ message: 'productId is required' });
    }

    if (dataStore.isMongo()) {
      let cart = await Cart.findOne({ userId: req.user.id });
      if (!cart) {
        cart = new Cart({ userId: req.user.id, items: [] });
      }

      const itemIndex = cart.items.findIndex(p => p.productId && p.productId.toString() === productId);
      if (itemIndex > -1) {
        cart.items[itemIndex].quantity += Number(quantity);
      } else {
        cart.items.push({ productId, quantity: Number(quantity) });
      }

      await cart.save();
      const populatedCart = await Cart.findById(cart._id).populate('items.productId');
      return res.json(sanitizeCart(populatedCart));
    }

    const cart = dataStore.addToCart(req.user.id, productId, Number(quantity));
    res.json(cart);
  } catch (error) {
    console.error('Error adding to cart:', error);
    const cart = dataStore.addToCart(req.user.id, req.body.productId, req.body.quantity);
    res.json(cart);
  }
});

// Update quantity
router.put('/:itemId', auth, async (req, res) => {
  try {
    const { quantity } = req.body;
    const parsedQty = parseInt(quantity, 10);

    if (dataStore.isMongo()) {
      const cart = await Cart.findOne({ userId: req.user.id });
      if (!cart) return res.status(404).json({ message: 'Cart not found' });

      if (parsedQty <= 0) {
        cart.items = cart.items.filter(p => p._id.toString() !== req.params.itemId);
      } else {
        const itemIndex = cart.items.findIndex(p => p._id.toString() === req.params.itemId);
        if (itemIndex > -1) {
          cart.items[itemIndex].quantity = parsedQty;
        }
      }

      await cart.save();
      const updatedCart = await Cart.findById(cart._id).populate('items.productId');
      return res.json(sanitizeCart(updatedCart));
    }

    let updatedCart;
    if (parsedQty <= 0) {
      updatedCart = dataStore.removeCartItem(req.user.id, req.params.itemId);
    } else {
      updatedCart = dataStore.updateCartItem(req.user.id, req.params.itemId, parsedQty);
    }

    res.json(updatedCart || { items: [] });
  } catch (error) {
    console.error('Error updating cart item:', error);
    res.status(500).json({ message: 'Server error updating cart' });
  }
});

// Remove item
router.delete('/:itemId', auth, async (req, res) => {
  try {
    if (dataStore.isMongo()) {
      const cart = await Cart.findOne({ userId: req.user.id });
      if (!cart) return res.status(404).json({ message: 'Cart not found' });

      cart.items = cart.items.filter(p => p._id.toString() !== req.params.itemId);
      await cart.save();
      const updatedCart = await Cart.findById(cart._id).populate('items.productId');
      return res.json(sanitizeCart(updatedCart));
    }

    const updatedCart = dataStore.removeCartItem(req.user.id, req.params.itemId);
    res.json(updatedCart || { items: [] });
  } catch (error) {
    console.error('Error removing cart item:', error);
    res.status(500).json({ message: 'Server error removing item' });
  }
});

module.exports = router;
