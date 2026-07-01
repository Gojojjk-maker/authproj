const express = require('express');
const router = express.Router();
const auth = require('../controllers/authController');
const { verifyAccessToken } = require('../middleware/verifyAccessToken');

router.post('/register', auth.register);
router.post('/login', auth.login);
router.post('/refresh-token', auth.refreshToken);
router.post('/logout', auth.logout);
router.get('/protected', verifyAccessToken, auth.protected);

module.exports = router;
