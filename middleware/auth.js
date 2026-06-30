// middleware/auth.js
// JWT token verify karne ka middleware - protected routes ke liye

const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  try {
    // Authorization header se token nikalo
    const authHeader = req.header('Authorization');

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Token nahi mila.',
      });
    }

    const token = authHeader.replace('Bearer ', '');

    // Token verify karo
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // User DB me hai ya nahi check karo
    const user = await User.findById(decoded.userId).select('-password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User nahi mila. Phir se login karo.',
      });
    }

    // req me user data daal do - agle middleware/controller me use hoga
    req.user = user;
    req.userId = user._id;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ success: false, message: 'Invalid token.' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Token expire ho gaya. Phir se login karo.' });
    }
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = auth;
