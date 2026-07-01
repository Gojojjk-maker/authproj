const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error('\nERROR: MONGO_URI not set in environment.');
    console.error('  - Create a `.env` from `.env.sample` and set `MONGO_URI`.');
    console.error('  - If using MongoDB Atlas, use the SRV connection string and whitelist your IP.');
    process.exit(1);
  }
  try {
    // Shorten server selection timeout so failures surface quickly during dev
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000
    });
    console.log('Connected to DB');
  } catch (err) {
    console.error('\nDB connection error:', err.message);
    console.error('  - Check that `MONGO_URI` is correct and your database accepts connections (IP whitelist, credentials).');
    process.exit(1);
  }
};

module.exports = connectDB;
