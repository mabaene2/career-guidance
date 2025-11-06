const jwt = require('jsonwebtoken');
const { auth } = require('../config/firebase');

// Middleware to verify JWT token
const verifyToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'Access token required' });
    }

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Verify user exists in Firebase Auth
    const user = await auth.getUser(decoded.uid);

    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    req.user = {
      uid: decoded.uid,
      email: decoded.email,
      role: decoded.role
    };

    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};

// Middleware to check if user is authenticated (for optional auth)
const optionalAuth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await auth.getUser(decoded.uid);

      if (user) {
        req.user = {
          uid: decoded.uid,
          email: decoded.email,
          role: decoded.role
        };
      }
    }

    next();
  } catch (error) {
    // Continue without authentication
    next();
  }
};

module.exports = { verifyToken, optionalAuth };
