require('dotenv').config();
const dns = require('dns');
const mongoose = require('mongoose');
const User = require('../src/models/User');

// Ensure DNS resolvers for SRV lookups
dns.setServers(['1.1.1.1', '8.8.8.8']);

(async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error('MONGO_URI not set in .env');
    process.exit(1);
  }
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.log('Connected to DB');
    const count = await User.countDocuments();
    console.log('Total users in DB:', count);
    const recent = await User.find({}).sort({ createdAt: -1 }).limit(10).select('email username createdAt');
    console.log('Recent users:');
    recent.forEach((u) => console.log('-', u.email || u.username, u.createdAt));
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('DB check failed:', err.message);
    process.exit(1);
  }
})();
