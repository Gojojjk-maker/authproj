require('dotenv').config();
const mongoose = require('mongoose');
const dns = require('dns');

// Use same DNS servers as the app to support SRV lookups for Atlas
dns.setServers(['1.1.1.1', '8.8.8.8']);

const uri = process.env.LOGIN_MONGO_URI;
if (!uri) {
  console.error('LOGIN_MONGO_URI not set in .env');
  process.exit(1);
}

async function run() {
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    const db = mongoose.connection.db;
    if (!db) throw new Error('No db on mongoose.connection');
    const docs = await db.collection('login').find({}).toArray();
    console.log('Found', docs.length, 'login documents');
    console.log(docs);
    await mongoose.disconnect();
  } catch (err) {
    console.error('Error querying login collection:', err.message);
    process.exit(1);
  }
}

run();
