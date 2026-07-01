// check.js
require('dotenv').config();
const dns = require('dns');
const mongoose = require('mongoose');
const uri = process.env.MONGO_URI;

// Prefer specific DNS resolvers to ensure consistent name resolution
dns.setServers(['1.1.1.1', '8.8.8.8']);

(async () => {
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log('OK: connected to MongoDB');
    await mongoose.connection.close();
  } catch (err) {
    console.error('Connection failed:', err.message);
    process.exit(1);
  }
})();
