const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');
const dns = require('dns');

dotenv.config();

// Use specific DNS resolvers to help SRV lookups for MongoDB Atlas
dns.setServers(['1.1.1.1', '8.8.8.8']);

const connectDB = require('./config/db');
const connectLoginDB = require('./config/loginDb');
const authRoutes = require('./routes/auth');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();
app.use(express.json());
app.use(cookieParser());

connectDB();

// connect to optional login DB and attach model factory to app locals
connectLoginDB().then((conn) => {
  if (conn) {
    // lazy-require the model factory so mongoose is not initialized twice
    const createLoginLogModel = require('./models/LoginLog');
    try {
      const LoginLog = createLoginLogModel(conn);
      if (LoginLog) app.locals.loginModel = LoginLog;
    } catch (err) {
      console.error('Failed to create LoginLog model:', err.message);
    }
  }
});

app.use('/api', authRoutes);

// Serve static frontend
app.use(express.static(path.join(__dirname, '..', 'public')));

// SPA fallback: serve index.html for any non-API GET request (enables client-side routing)
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  const indexPath = path.join(__dirname, '..', 'public', 'index.html');
  res.sendFile(indexPath, (err) => {
    if (err) next();
  });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
