const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { products: initialProducts } = require('./seed');

const DATA_DIR = process.env.VERCEL ? path.join('/tmp', 'data') : path.join(__dirname, 'data');
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const CARTS_FILE = path.join(DATA_DIR, 'carts.json');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');

let isMongoConnected = false;

// Helpers to read/write JSON files safely
function readJSON(file, defaultVal = []) {
  try {
    if (!fs.existsSync(file)) {
      return defaultVal;
    }
    const data = fs.readFileSync(file, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error(`Error reading ${file}:`, err.message);
    return defaultVal;
  }
}

function writeJSON(file, data) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error(`Error writing ${file}:`, err.message);
  }
}

function generateId() {
  return (
    Math.floor(Date.now() / 1000).toString(16) +
    'xxxxxxxxxxxxxxxx'.replace(/[x]/g, () => Math.floor(Math.random() * 16).toString(16))
  );
}

// Initialize files if not existing
async function initLocalData() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const bundledDir = path.join(__dirname, 'data');
    if (fs.existsSync(bundledDir)) {
      for (const file of ['products.json', 'users.json', 'carts.json', 'orders.json']) {
        const src = path.join(bundledDir, file);
        const dest = path.join(DATA_DIR, file);
        if (fs.existsSync(src) && !fs.existsSync(dest)) {
          try {
            fs.copyFileSync(src, dest);
          } catch (e) {
            console.error(`Error copying ${file} to /tmp:`, e.message);
          }
        }
      }
    }
  }

  // Initialize products
  const currentProducts = readJSON(PRODUCTS_FILE, []);
  if (currentProducts.length === 0) {
    const productsWithIds = initialProducts.map((p, index) => ({
      _id: (Date.now() + index).toString(16).padStart(24, '0'),
      ...p,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }));
    writeJSON(PRODUCTS_FILE, productsWithIds);
    console.log(`[Local DB] Initialized ${productsWithIds.length} delicious products in local store.`);
  }

  // Initialize Admin user
  const currentUsers = readJSON(USERS_FILE, []);
  const adminExists = currentUsers.some(u => u.email === 'admin@delicious.com');
  if (!adminExists) {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);
    const adminUser = {
      _id: '0000000000000000000admin',
      name: 'Admin User',
      email: 'admin@delicious.com',
      password: hashedPassword,
      isAdmin: true,
      createdAt: new Date().toISOString()
    };
    currentUsers.push(adminUser);
    writeJSON(USERS_FILE, currentUsers);
    console.log('[Local DB] Initialized admin user (admin@delicious.com / admin123).');
  }

  if (!fs.existsSync(CARTS_FILE)) {
    writeJSON(CARTS_FILE, []);
  }

  if (!fs.existsSync(ORDERS_FILE)) {
    writeJSON(ORDERS_FILE, []);
  }
}

// Database Connection Manager
async function initDatabase() {
  await initLocalData();

  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/delicious';
  try {
    console.log('Attempting MongoDB connection...');
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 2000,
      connectTimeoutMS: 2000
    });
    isMongoConnected = true;
    console.log(' MongoDB connected successfully.');

    // Auto-seed MongoDB if empty
    const Product = require('./models/Product');
    const User = require('./models/User');
    const count = await Product.countDocuments();
    if (count === 0) {
      console.log('MongoDB is empty. Seeding initial products & admin...');
      await Product.insertMany(initialProducts);
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('admin123', salt);
      await User.findOneAndUpdate(
        { email: 'admin@delicious.com' },
        { name: 'Admin User', email: 'admin@delicious.com', password: hashedPassword, isAdmin: true },
        { upsert: true }
      );
      console.log(' MongoDB seeded successfully.');
    }
  } catch (err) {
    isMongoConnected = false;
    console.warn(`[Notice] MongoDB is not running locally (${err.message}).`);
    console.log(' Active: Resilient local JSON data store (/server/data/). All features (products, cart, checkout, auth) will work smoothly!');
  }
}

// Data Store Accessors
const dataStore = {
  isMongo: () => isMongoConnected,
  initDatabase,

  // Products
  getProducts: () => {
    return readJSON(PRODUCTS_FILE, []);
  },
  getProductById: (id) => {
    const products = readJSON(PRODUCTS_FILE, []);
    return products.find(p => p._id === id || p.id === id) || null;
  },
  createProduct: (productData) => {
    const products = readJSON(PRODUCTS_FILE, []);
    const newProduct = {
      _id: generateId(),
      ...productData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    products.unshift(newProduct);
    writeJSON(PRODUCTS_FILE, products);
    return newProduct;
  },
  updateProduct: (id, updateData) => {
    const products = readJSON(PRODUCTS_FILE, []);
    const index = products.findIndex(p => p._id === id || p.id === id);
    if (index === -1) return null;
    products[index] = {
      ...products[index],
      ...updateData,
      updatedAt: new Date().toISOString()
    };
    writeJSON(PRODUCTS_FILE, products);
    return products[index];
  },
  deleteProduct: (id) => {
    let products = readJSON(PRODUCTS_FILE, []);
    const exists = products.some(p => p._id === id || p.id === id);
    if (!exists) return false;
    products = products.filter(p => p._id !== id && p.id !== id);
    writeJSON(PRODUCTS_FILE, products);
    return true;
  },

  // Users
  getUserByEmail: (email) => {
    const users = readJSON(USERS_FILE, []);
    return users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
  },
  getUserById: (id) => {
    const users = readJSON(USERS_FILE, []);
    return users.find(u => u._id === id || u.id === id) || null;
  },
  createUser: async ({ name, email, password, isAdmin = false }) => {
    const users = readJSON(USERS_FILE, []);
    const newUser = {
      _id: generateId(),
      name,
      email,
      password,
      isAdmin,
      createdAt: new Date().toISOString()
    };
    users.push(newUser);
    writeJSON(USERS_FILE, users);
    return newUser;
  },

  // Cart
  getCart: (userId) => {
    const carts = readJSON(CARTS_FILE, []);
    let cart = carts.find(c => c.userId === userId);
    if (!cart) {
      cart = { _id: generateId(), userId, items: [] };
      carts.push(cart);
      writeJSON(CARTS_FILE, carts);
    }
    // Populate products
    const products = readJSON(PRODUCTS_FILE, []);
    const populatedItems = cart.items
      .map(item => {
        const prod = products.find(p => p._id === item.productId || p.id === item.productId);
        return prod ? { ...item, productId: prod } : null;
      })
      .filter(Boolean);

    return { ...cart, items: populatedItems };
  },

  addToCart: (userId, productId, quantity = 1) => {
    const carts = readJSON(CARTS_FILE, []);
    let cart = carts.find(c => c.userId === userId);
    if (!cart) {
      cart = { _id: generateId(), userId, items: [] };
      carts.push(cart);
    }
    const itemIndex = cart.items.findIndex(
      i => (typeof i.productId === 'object' ? i.productId._id : i.productId) === productId
    );
    if (itemIndex > -1) {
      cart.items[itemIndex].quantity += quantity;
    } else {
      cart.items.push({
        _id: generateId(),
        productId,
        quantity
      });
    }
    writeJSON(CARTS_FILE, carts);
    return dataStore.getCart(userId);
  },

  updateCartItem: (userId, itemId, quantity) => {
    const carts = readJSON(CARTS_FILE, []);
    let cart = carts.find(c => c.userId === userId);
    if (!cart) return null;
    const itemIndex = cart.items.findIndex(i => i._id === itemId);
    if (itemIndex > -1) {
      cart.items[itemIndex].quantity = quantity;
      writeJSON(CARTS_FILE, carts);
      return dataStore.getCart(userId);
    }
    return null;
  },

  removeCartItem: (userId, itemId) => {
    const carts = readJSON(CARTS_FILE, []);
    let cart = carts.find(c => c.userId === userId);
    if (!cart) return null;
    cart.items = cart.items.filter(i => i._id !== itemId);
    writeJSON(CARTS_FILE, carts);
    return dataStore.getCart(userId);
  },

  clearCart: (userId) => {
    const carts = readJSON(CARTS_FILE, []);
    let cart = carts.find(c => c.userId === userId);
    if (cart) {
      cart.items = [];
      writeJSON(CARTS_FILE, carts);
    }
  },

  // Orders
  createOrder: (orderData) => {
    const orders = readJSON(ORDERS_FILE, []);
    const newOrder = {
      _id: generateId(),
      ...orderData,
      status: 'Pending',
      createdAt: new Date().toISOString()
    };
    orders.unshift(newOrder);
    writeJSON(ORDERS_FILE, orders);
    return newOrder;
  },

  getUserOrders: (userId) => {
    const orders = readJSON(ORDERS_FILE, []);
    const userOrders = orders.filter(o => o.userId === userId);
    const products = readJSON(PRODUCTS_FILE, []);
    return userOrders.map(order => ({
      ...order,
      items: order.items.map(item => {
        const prod = products.find(p => p._id === item.productId || p.id === item.productId);
        return {
          ...item,
          productId: prod || { name: 'Delicious Sweet Treat', price: item.price }
        };
      })
    }));
  }
};

module.exports = dataStore;
