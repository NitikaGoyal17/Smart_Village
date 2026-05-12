// src/controllers/userController.js — Admin: manage all users

const User        = require('../models/User');
const ApiResponse = require('../utils/apiResponse');

// ── GET /api/users ────────────────────────────────────────────
exports.getAll = async (req, res, next) => {
  try {
    const page  = Math.max(parseInt(req.query.page)  || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const skip  = (page - 1) * limit;
    const filter = {};
    if (req.query.role)    filter.role    = req.query.role;
    if (req.query.village) filter.village = new RegExp(req.query.village, 'i');
    if (req.query.search)  filter.$or = [
      { name:     new RegExp(req.query.search, 'i') },
      { username: new RegExp(req.query.search, 'i') },
      { email:    new RegExp(req.query.search, 'i') },
    ];

    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      User.countDocuments(filter),
    ]);

    return ApiResponse.paginated(res, users, page, limit, total);
  } catch (err) {
    next(err);
  }
};

// ── GET /api/users/:id ────────────────────────────────────────
exports.getOne = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).lean();
    if (!user) return ApiResponse.notFound(res, 'User not found');
    return ApiResponse.success(res, { user });
  } catch (err) {
    next(err);
  }
};

// ── PUT /api/users/:id ────────────────────────────────────────
exports.update = async (req, res, next) => {
  try {
    // Prevent password update through this route
    delete req.body.password;
    const user = await User.findByIdAndUpdate(
      req.params.id, req.body, { new: true, runValidators: true }
    );
    if (!user) return ApiResponse.notFound(res, 'User not found');
    return ApiResponse.success(res, { user }, 'User updated');
  } catch (err) {
    next(err);
  }
};

// ── DELETE /api/users/:id ─────────────────────────────────────
exports.remove = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return ApiResponse.error(res, 'You cannot delete your own account', 400);
    }
    const user = await User.findByIdAndUpdate(
      req.params.id, { isActive: false }, { new: true }
    );
    if (!user) return ApiResponse.notFound(res, 'User not found');
    return ApiResponse.success(res, {}, 'User deactivated');
  } catch (err) {
    next(err);
  }
};

// ── PUT /api/users/:id/role ───────────────────────────────────
exports.changeRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    const validRoles = ['admin', 'sarpanch', 'officer', 'villager'];
    if (!validRoles.includes(role)) {
      return ApiResponse.error(res, `Invalid role. Must be one of: ${validRoles.join(', ')}`, 400);
    }
    const user = await User.findByIdAndUpdate(
      req.params.id, { role }, { new: true }
    );
    if (!user) return ApiResponse.notFound(res, 'User not found');
    return ApiResponse.success(res, { user }, `Role updated to ${role}`);
  } catch (err) {
    next(err);
  }
};

// ── PUT /api/users/:id/activate ────────────────────────────────
exports.activate = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id, { isActive: true }, { new: true }
    );
    if (!user) return ApiResponse.notFound(res, 'User not found');
    return ApiResponse.success(res, { user }, 'User activated');
  } catch (err) {
    next(err);
  }
};

// ── PUT /api/users/:id/deactivate ──────────────────────────────
exports.deactivate = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return ApiResponse.error(res, 'You cannot deactivate your own account', 400);
    }
    const user = await User.findByIdAndUpdate(
      req.params.id, { isActive: false }, { new: true }
    );
    if (!user) return ApiResponse.notFound(res, 'User not found');
    return ApiResponse.success(res, { user }, 'User deactivated');
  } catch (err) {
    next(err);
  }
};
