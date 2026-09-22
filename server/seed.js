const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

dotenv.config();

const products = [
  {
    name: 'Classic Dark Chocolate',
    description: 'Rich, smooth, and perfectly balanced 70% dark chocolate handcrafted with Venezuelan cocoa beans.',
    price: 15.99,
    category: 'chocolate',
    imageUrl: 'https://images.unsplash.com/photo-1548907040-4baa42d10919?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    stock: 50
  },
  {
    name: 'Milk Chocolate Truffles',
    description: 'Melt-in-your-mouth milk chocolate truffles dusted with fine cocoa and a velvety creamy ganache center.',
    price: 18.50,
    category: 'chocolate',
    imageUrl: 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    stock: 40
  },
  {
    name: 'Belgian Dark Raspberry Truffles',
    description: 'Rich 64% dark chocolate shells filled with tart raspberry compote and silky chocolate ganache.',
    price: 19.99,
    category: 'chocolate',
    imageUrl: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    stock: 35
  },
  {
    name: 'White Chocolate Pistachio Bark',
    description: 'Creamy artisanal white chocolate layered with roasted green pistachios and dried cranberries.',
    price: 16.50,
    category: 'chocolate',
    imageUrl: 'https://images.unsplash.com/photo-1582293041079-7814c2f12063?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    stock: 45
  },
  {
    name: 'Hazelnut Praline Bonbons',
    description: 'Crisp dark chocolate gemstone shells holding a decadent caramelized Piedmont hazelnut crunch.',
    price: 22.00,
    category: 'chocolate',
    imageUrl: 'https://images.unsplash.com/photo-1575377427643-0b7a8a183ec9?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    stock: 30
  },
  {
    name: 'Gourmet Artisan Chocolate Gift Box',
    description: 'A luxurious 16-piece collection of our most celebrated handcrafted chocolates, truffles, and pralines.',
    price: 34.99,
    category: 'chocolate',
    imageUrl: 'https://images.unsplash.com/photo-1526081347589-7fa3cb41b4b2?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    stock: 25
  },
  {
    name: 'Caramel Pecan Fudge',
    description: 'Old-fashioned homemade fudge blended with buttery golden caramel and toasted Georgia pecans.',
    price: 12.00,
    category: 'fudge',
    imageUrl: 'https://images.unsplash.com/photo-1579954115545-a95591f28bfc?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    stock: 30
  },
  {
    name: 'Vanilla Bean Fudge',
    description: 'Classic velvety white fudge infused with fragrant scraped Madagascar Bourbon vanilla beans.',
    price: 10.50,
    category: 'fudge',
    imageUrl: 'https://images.unsplash.com/photo-1600326145359-3a44909d1a39?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    stock: 35
  },
  {
    name: 'Sea Salt Caramel Swirl Fudge',
    description: 'Rich dark chocolate fudge marbled with salted butter caramel and finished with French Maldon sea salt.',
    price: 13.50,
    category: 'fudge',
    imageUrl: 'https://images.unsplash.com/photo-1528975604071-b4dc52a2d18c?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    stock: 40
  },
  {
    name: 'Espresso Dark Chocolate Fudge',
    description: 'Deep espresso-infused dark chocolate fudge that combines the bold kick of Arabica coffee with cocoa.',
    price: 12.50,
    category: 'fudge',
    imageUrl: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    stock: 25
  },
  {
    name: 'Chunky Chocolate Chip Cookies',
    description: 'Freshly baked bakery-style cookies boasting golden crisp edges, soft centers, and massive Belgian chocolate chunks.',
    price: 8.99,
    category: 'cookie',
    imageUrl: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    stock: 60
  },
  {
    name: 'Double Chocolate Macadamia Cookies',
    description: 'Decadent Dutch cocoa cookies packed with roasted Hawaiian macadamias and white chocolate chips.',
    price: 9.99,
    category: 'cookie',
    imageUrl: 'https://images.unsplash.com/photo-1605335967732-b7a42ec3400a?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    stock: 45
  },
  {
    name: 'Nutella Swirl Butter Cookies',
    description: 'Delicate buttery shortbread cookies swirled with warm hazelnut spread and a dash of cinnamon.',
    price: 10.50,
    category: 'cookie',
    imageUrl: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    stock: 50
  },
  {
    name: 'Red Velvet White Chocolate Cookies',
    description: 'Vibrant red velvet dough cookies studded with sweet white chocolate morsels and hints of cream cheese flavor.',
    price: 9.50,
    category: 'cookie',
    imageUrl: 'https://images.unsplash.com/photo-1618923850107-d1a234d7a736?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    stock: 40
  }
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 3000 });
    console.log('MongoDB connected for seeding');
    await Product.deleteMany({});
    await User.deleteMany({});
    await Product.insertMany(products);
    
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);
    await User.create({
      name: 'Admin User',
      email: 'admin@delicious.com',
      password: hashedPassword,
      isAdmin: true
    });
    
    console.log(`Database Seeded Successfully with ${products.length} products and admin user.`);
    process.exit(0);
  } catch (error) {
    console.log('Error seeding DB (is MongoDB running?):', error.message);
    process.exit(1);
  }
};

if (require.main === module) {
  seedDB();
}

module.exports = { products };
