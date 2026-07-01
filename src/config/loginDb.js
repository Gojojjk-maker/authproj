const mongoose = require('mongoose');

const connectLoginDB = async () => {
  const uri = process.env.LOGIN_MONGO_URI;
  if (!uri) {
    console.warn('LOGIN_MONGO_URI not set; login events will not be recorded to a separate DB.');
    return null;
  }
  try {
    const conn = await mongoose.createConnection(uri, {
      // keep server selection timeout shorter in dev
      serverSelectionTimeoutMS: 10000
    });
    console.log('Connected to login DB');
    return conn;
  } catch (err) {
    console.error('Login DB connection error:', err.message);
    return null;
  }
};

module.exports = connectLoginDB;
