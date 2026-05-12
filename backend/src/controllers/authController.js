// src/controllers/authController.js

const jwt        = require('jsonwebtoken');
const User       = require('../models/User');
const ApiResponse = require('../utils/apiResponse');
const logger     = require('../utils/logger');

// ── Generate JWT ─────────────────────────────────────────────
const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

// ── POST /api/auth/register ───────────────────────────────────
exports.register = async (req, res, next) => {
  try {
    const { name, username, email, password, phone, role, village, sector } = req.body;

    // Prevent self-assigning admin role
    const safeRole = ['villager', 'officer'].includes(role) ? role : 'villager';

    const user = await User.create({
      name, username, email, password, phone, village, sector,
      role: safeRole,
    });

    const token = signToken(user._id);
    logger.info(`New user registered: ${user.username} (${user.role})`);

    return ApiResponse.created(res, {
      token,
      user: user.toSafeObject(),
    }, 'Registration successful');
  } catch (err) {
    next(err);
  }
};

// ── POST /api/auth/login ──────────────────────────────────────
exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return ApiResponse.error(res, 'Username and password are required', 400);
    }

    // Include password field explicitly
    const user = await User.findOne({
      $or: [{ username }, { email: username }],
    }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      return ApiResponse.unauthorized(res, 'Invalid credentials');
    }

    if (!user.isActive) {
      return ApiResponse.unauthorized(res, 'Account deactivated — contact administrator');
    }

    // Update last login
    user.lastLogin = Date.now();
    await user.save({ validateBeforeSave: false });

    const token = signToken(user._id);
    logger.info(`User logged in: ${user.username}`);

    return ApiResponse.success(res, {
      token,
      user: user.toSafeObject(),
    }, 'Login successful');
  } catch (err) {
    next(err);
  }
};

// ── GET /api/auth/me ──────────────────────────────────────────
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    return ApiResponse.success(res, { user: user.toSafeObject() });
  } catch (err) {
    next(err);
  }
};

// ── PUT /api/auth/update-profile ─────────────────────────────
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, phone, village, sector } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, phone, village, sector },
      { new: true, runValidators: true }
    );

    return ApiResponse.success(res, { user: user.toSafeObject() }, 'Profile updated');
  } catch (err) {
    next(err);
  }
};

// ── PUT /api/auth/change-password ────────────────────────────
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');

    if (!(await user.comparePassword(currentPassword))) {
      return ApiResponse.error(res, 'Current password is incorrect', 400);
    }

    user.password = newPassword;
    await user.save();

    const token = signToken(user._id);
    return ApiResponse.success(res, { token }, 'Password changed successfully');
  } catch (err) {
    next(err);
  }
};

// ── POST /api/auth/logout ─────────────────────────────────────
exports.logout = (req, res) => {
  // For stateless JWT, logout is handled client-side by discarding token
  return ApiResponse.success(res, {}, 'Logged out successfully');
};

// ── POST /api/auth/forgot-password ───────────────────────────
// Sends password reset email (simulated for demo)
exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return ApiResponse.error(res, 'Email is required', 400);
    }

    const user = await User.findOne({ email });
    if (!user) {
      // Don't reveal if email exists (security best practice)
      return ApiResponse.success(res, {}, 'If email exists, reset link sent');
    }

    // Generate reset token (valid for 30 minutes)
    const resetToken = jwt.sign(
      { id: user._id, type: 'reset' },
      process.env.JWT_SECRET,
      { expiresIn: '30m' }
    );

    // In production, send via email. For demo, log it
    logger.info(`Password reset token for ${email}: ${resetToken}`);
    
    // Simulated: In real app, send email with link like:
    // http://localhost:3000/reset-password.html?token={resetToken}

    return ApiResponse.success(res, 
      { resetToken }, // Only for demo - don't expose in production!
      'Password reset instructions sent to email'
    );
  } catch (err) {
    next(err);
  }
};

// ── POST /api/auth/reset-password ────────────────────────────
// Reset password using token
exports.resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return ApiResponse.error(res, 'Token and new password required', 400);
    }

    // Verify reset token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
      if (decoded.type !== 'reset') {
        return ApiResponse.error(res, 'Invalid token type', 400);
      }
    } catch (err) {
      return ApiResponse.error(res, 'Token expired or invalid', 400);
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      return ApiResponse.error(res, 'User not found', 404);
    }

    // Update password
    user.password = newPassword;
    user.passwordChangedAt = Date.now();
    await user.save();

    logger.info(`Password reset for user: ${user.username}`);

    const newToken = signToken(user._id);
    return ApiResponse.success(res, 
      { token: newToken, user: user.toSafeObject() },
      'Password reset successful'
    );
  } catch (err) {
    next(err);
  }
};
