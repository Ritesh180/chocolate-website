const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const dataStore = require('./dataStore');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Database (MongoDB with resilient local JSON fallback)
dataStore.initDatabase();

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/cart', require('./routes/cart'));
app.use('/api/orders', require('./routes/orders'));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    storage: dataStore.isMongo() ? 'MongoDB' : 'Local JSON Store',
    timestamp: new Date().toISOString()
  });
});

const PORT = process.env.PORT || 5000;
if (!process.env.VERCEL) {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = app;
