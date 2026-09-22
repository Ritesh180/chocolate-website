const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const dataStore = require('../dataStore');

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please fill in all fields' });
    }

    // Check if user already exists
    let existingUser = null;
    if (dataStore.isMongo()) {
      existingUser = await User.findOne({ email: email.toLowerCase() });
    } else {
      existingUser = dataStore.getUserByEmail(email);
    }

    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    let newUser = null;
    if (dataStore.isMongo()) {
      newUser = new User({ name: name.trim(), email: email.toLowerCase().trim(), password: hashedPassword });
      await newUser.save();
      dataStore.createUser({ name: newUser.name, email: newUser.email, password: hashedPassword, isAdmin: false });
    } else {
      newUser = await dataStore.createUser({
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password: hashedPassword,
        isAdmin: false
      });
    }

    const payload = {
      id: newUser._id || newUser.id,
      name: newUser.name,
      email: newUser.email,
      isAdmin: newUser.isAdmin || false
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET || 'supersecretjwtkey', { expiresIn: '7d' });

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: payload
    });
  } catch (error) {
    console.error('Error during registration:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Please enter both email and password' });
    }

    let user = null;
    if (dataStore.isMongo()) {
      user = await User.findOne({ email: email.toLowerCase().trim() });
    }
    if (!user) {
      user = dataStore.getUserByEmail(email.toLowerCase().trim());
    }

    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const payload = {
      id: user._id || user.id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin || false
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET || 'supersecretjwtkey', { expiresIn: '7d' });

    res.json({
      token,
      user: payload
    });
  } catch (error) {
    console.error('Error during login:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// Get current user profile
router.get('/me', auth, async (req, res) => {
  try {
    let user = null;
    if (dataStore.isMongo()) {
      user = await User.findById(req.user.id).select('-password');
    }
    if (!user) {
      user = dataStore.getUserById(req.user.id);
    }

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      id: user._id || user.id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin || false
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
