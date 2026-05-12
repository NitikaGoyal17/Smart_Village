// src/middleware/auth.js
// JWT authentication & role-based access control

const jwt        = require('jsonwebtoken');
const User       = require('../models/User');
const ApiResponse = require('../utils/apiResponse');
const logger     = require('../utils/logger');

// ── Verify JWT ────────────────────────────────────────────────
const protect = async (req, res, next) => {
  try {
    let token;

    // Accept token from Authorization header OR cookie
    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies?.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return ApiResponse.unauthorized(res, 'Access denied — no token provided');
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch user (exclude password)
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return ApiResponse.unauthorized(res, 'User no longer exists');
    }

    if (!user.isActive) {
      return ApiResponse.unauthorized(res, 'Account has been deactivated');
    }

    // Check if password changed after token was issued
    if (user.changedPasswordAfter(decoded.iat)) {
      return ApiResponse.unauthorized(res, 'Password changed — please login again');
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return ApiResponse.unauthorized(res, 'Token expired — please login again');
    }
    if (err.name === 'JsonWebTokenError') {
      return ApiResponse.unauthorized(res, 'Invalid token');
    }
    logger.error('Auth middleware error:', err);
    return ApiResponse.error(res, 'Authentication failed');
  }
};

// ── Role guard factory ─────────────────────────────────────────
// Usage: authorize('admin', 'sarpanch')
const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return ApiResponse.forbidden(
      res,
      `Role '${req.user.role}' is not permitted for this action`
    );
  }
  next();
};

// ── Optional auth (attach user if token present, don't fail) ──
const optionalAuth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
    }
  } catch (_) {
    // silently ignore
  }
  next();
};

module.exports = { protect, authorize, optionalAuth };
