const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateAccessToken = (user) => {
  const payload = { id: user._id, email: user.email };
  return jwt.sign(payload, process.env.ACCESS_TOKEN_SECRET, { expiresIn: process.env.ACCESS_TOKEN_EXPIRY || '15m' });
};

const generateRefreshToken = (user) => {
  const payload = { id: user._id, email: user.email };
  return jwt.sign(payload, process.env.REFRESH_TOKEN_SECRET, { expiresIn: process.env.REFRESH_TOKEN_EXPIRY || '7d' });
};

exports.register = async (req, res, next) => {
  try {
    const { email, username, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });
    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ message: 'User already exists' });
    const user = new User({ email, username, password });
    await user.save();
    return res.status(201).json({ message: 'User registered' });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Invalid credentials' });
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    const match = await user.comparePassword(password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Save refresh token to DB (single-device)
    user.refreshToken = refreshToken;
    await user.save();

    // Record login event to the separate login DB if available
    try {
      const LoginLog = req && req.app && req.app.locals && req.app.locals.loginModel;
      if (LoginLog) {
        const doc = await LoginLog.create({
          userId: user._id,
          email: user.email,
          ip: req.ip,
          userAgent: req.get('User-Agent'),
          success: true
        });
        console.log('Login event recorded:', doc._id && doc._id.toString());
      }
    } catch (logErr) {
      // do not block login if logging fails
      console.error('Failed to record login event:', logErr.message);
    }

    // Send refresh token as httpOnly cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 24 * 7 // fallback 7 days
    });

    return res.json({ message: 'Logged in', accessToken });
  } catch (err) {
    next(err);
  }
};

exports.refreshToken = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return res.status(401).json({ message: 'No refresh token' });
    let payload;
    try {
      payload = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
    } catch (err) {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }
    const user = await User.findById(payload.id);
    if (!user) return res.status(401).json({ message: 'Invalid refresh token' });
    if (!user.refreshToken || user.refreshToken !== token) {
      return res.status(401).json({ message: 'Refresh token revoked' });
    }

    const accessToken = generateAccessToken(user);
    return res.json({ accessToken });
  } catch (err) {
    next(err);
  }
};

exports.logout = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    if (token) {
      // find user by refresh token and clear it
      const user = await User.findOne({ refreshToken: token });
      if (user) {
        user.refreshToken = undefined;
        await user.save();
      }
    }
    res.clearCookie('refreshToken');
    return res.json({ message: 'Logged out' });
  } catch (err) {
    next(err);
  }
};

exports.protected = async (req, res) => {
  return res.json({ message: 'This is protected data', user: req.user });
};
