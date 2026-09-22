const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { adminAuth } = require('../middleware/auth');
const dataStore = require('../dataStore');

// Get all products
router.get('/', async (req, res) => {
  try {
    if (dataStore.isMongo()) {
      const products = await Product.find().sort({ createdAt: -1 });
      return res.json(products);
    }
    const products = dataStore.getProducts();
    res.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    // Fallback to local store on error
    res.json(dataStore.getProducts());
  }
});

// Get single product
router.get('/:id', async (req, res) => {
  try {
    if (dataStore.isMongo()) {
      const product = await Product.findById(req.params.id);
      if (product) return res.json(product);
    }
    const product = dataStore.getProductById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (error) {
    console.error('Error fetching product:', error);
    const product = dataStore.getProductById(req.params.id);
    if (product) return res.json(product);
    res.status(404).json({ message: 'Product not found' });
  }
});

// Add product - Admin only
router.post('/', adminAuth, async (req, res) => {
  try {
    const { name, description, price, category, imageUrl, stock } = req.body;

    if (!name || !description || price === undefined || !imageUrl) {
      return res.status(400).json({ message: 'Please provide all required fields (name, description, price, imageUrl).' });
    }

    const parsedPrice = parseFloat(price);
    const parsedStock = parseInt(stock, 10) || 10;

    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      return res.status(400).json({ message: 'Price must be a valid positive number.' });
    }

    const productPayload = {
      name: name.trim(),
      description: description.trim(),
      price: parsedPrice,
      category: (category || 'chocolate').toLowerCase().trim(),
      imageUrl: imageUrl.trim(),
      stock: parsedStock
    };

    if (dataStore.isMongo()) {
      const product = new Product(productPayload);
      await product.save();
      // Keep local store in sync
      dataStore.createProduct(product.toObject());
      return res.status(201).json(product);
    }

    const createdProduct = dataStore.createProduct(productPayload);
    res.status(201).json(createdProduct);
  } catch (error) {
    console.error('Error adding product:', error);
    res.status(500).json({ message: error.message || 'Server error adding product' });
  }
});

// Update product - Admin only
router.put('/:id', adminAuth, async (req, res) => {
  try {
    if (dataStore.isMongo()) {
      const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
      if (product) {
        dataStore.updateProduct(req.params.id, req.body);
        return res.json(product);
      }
    }
    const updated = dataStore.updateProduct(req.params.id, req.body);
    if (!updated) return res.status(404).json({ message: 'Product not found' });
    res.json(updated);
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ message: 'Server error updating product' });
  }
});

// Delete product - Admin only
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    if (dataStore.isMongo()) {
      await Product.findByIdAndDelete(req.params.id);
    }
    dataStore.deleteProduct(req.params.id);
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ message: 'Server error deleting product' });
  }
});

module.exports = router;
