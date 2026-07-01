const mongoose = require('mongoose');

// This module expects to be required after a login DB connection is created
// and passed the connection instance. To keep requires simple, we'll export
// a factory that accepts a connection and returns the model.

const createLoginLogModel = (conn) => {
  if (!conn) return null;
  try {
    return conn.model('LoginLog');
  } catch (e) {
    // model doesn't exist yet on this connection
  }

  const LoginLogSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    email: { type: String },
    ip: { type: String },
    userAgent: { type: String },
    success: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now }
  }, { collection: 'login' });

  // create model using explicit collection name `login` so it appears
  // in the cluster as the `login` collection under the chosen DB
  return conn.model('LoginLog', LoginLogSchema, 'login');
};

module.exports = createLoginLogModel;
