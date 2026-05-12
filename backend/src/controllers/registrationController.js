// src/controllers/registrationController.js
// ─────────────────────────────────────────────────────────────
// Handle user registration requests
// ─────────────────────────────────────────────────────────────

const RegistrationRequest = require('../models/RegistrationRequest');
const User = require('../models/User');
const ApiResponse = require('../utils/apiResponse');
const logger = require('../utils/logger');

// ── POST /api/registration-requests - Villager submits request ────────
exports.submitRequest = async (req, res, next) => {
  try {
    const { name, aadhar, email, phone, village, sector, reason } = req.body;

    // Check if Aadhar already exists
    const existingRequest = await RegistrationRequest.findOne({ aadhar });
    if (existingRequest && existingRequest.status === 'pending') {
      return ApiResponse.error(res, 'Request already pending for this Aadhar', 400);
    }

    const existingUser = await User.findOne({ aadhar });
    if (existingUser) {
      return ApiResponse.error(res, 'User already registered with this Aadhar', 400);
    }

    // Check if email already exists (only if email is provided)
    if (email) {
      const emailExists = await User.findOne({ email });
      if (emailExists) {
        return ApiResponse.error(res, 'Email already registered', 400);
      }
    }

    const request = await RegistrationRequest.create({
      name,
      aadhar,
      email,
      phone,
      village,
      sector,
      reason,
      status: 'pending',
    });

    logger.info(`New registration request: ${aadhar} - ${name}`);

    return ApiResponse.created(res, request, 'Registration request submitted successfully');
  } catch (err) {
    next(err);
  }
};

// ── GET /api/registration-requests - Admin views all requests ─────────
exports.getAllRequests = async (req, res, next) => {
  try {
    const { status, search } = req.query;

    const query = {};

    if (status) {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { aadhar: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }

    const requests = await RegistrationRequest.find(query)
      .populate('processedBy', 'name email username')
      .sort({ createdAt: -1 });

    return ApiResponse.success(res, requests, 'Requests retrieved successfully');
  } catch (err) {
    next(err);
  }
};

// ── GET /api/registration-requests/:id - Get single request ──────────
exports.getRequestById = async (req, res, next) => {
  try {
    const request = await RegistrationRequest.findById(req.params.id).populate(
      'processedBy',
      'name email username'
    );

    if (!request) {
      return ApiResponse.notFound(res, 'Request not found');
    }

    return ApiResponse.success(res, request);
  } catch (err) {
    next(err);
  }
};

// ── POST /api/registration-requests/:id/approve - Admin approves ──────
exports.approveRequest = async (req, res, next) => {
  try {
    const { password } = req.body;

    if (!password || password.length < 6) {
      return ApiResponse.error(res, 'Password must be at least 6 characters', 400);
    }

    const request = await RegistrationRequest.findById(req.params.id);

    if (!request) {
      return ApiResponse.notFound(res, 'Request not found');
    }

    if (request.status !== 'pending') {
      return ApiResponse.error(res, `Request already ${request.status}`, 400);
    }

    // Generate unique username from name + last 4 digits of aadhar
    const baseUsername = request.name
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .substring(0, 12);
    const suffix = request.aadhar.slice(-4);
    let username = `${baseUsername}${suffix}`;

    // Ensure username is unique
    const existingUsername = await User.findOne({ username });
    if (existingUsername) {
      username = `${baseUsername}${suffix}${Date.now().toString().slice(-3)}`;
    }

    // Create new user from request
    const user = await User.create({
      name: request.name,
      username,
      email: request.email,
      aadhar: request.aadhar,
      phone: request.phone,
      village: request.village,
      sector: request.sector,
      district: request.district,
      state: request.state,
      password,
      role: 'villager',
      isActive: true,
    });

    // Update request status
    request.status = 'approved';
    request.processedBy = req.user._id;
    request.processedAt = new Date();
    request.adminNotes = req.body.adminNotes || '';
    await request.save();

    logger.info(`Registration approved: ${user.aadhar} - ${user.name} (username: ${user.username})`);

    return ApiResponse.success(
      res,
      {
        request,
        user: user.toSafeObject(),
        username: user.username,
      },
      `User registered successfully. Login username: ${user.username}`
    );
  } catch (err) {
    next(err);
  }
};

// ── POST /api/registration-requests/:id/reject - Admin rejects ───────
exports.rejectRequest = async (req, res, next) => {
  try {
    const { reason } = req.body;

    const request = await RegistrationRequest.findById(req.params.id);

    if (!request) {
      return ApiResponse.notFound(res, 'Request not found');
    }

    if (request.status !== 'pending') {
      return ApiResponse.error(res, `Request already ${request.status}`, 400);
    }

    request.status = 'rejected';
    request.processedBy = req.user._id;
    request.processedAt = new Date();
    request.adminNotes = reason || '';
    await request.save();

    logger.info(`Registration rejected: ${request.aadhar} - ${request.name}`);

    return ApiResponse.success(res, request, 'Request rejected');
  } catch (err) {
    next(err);
  }
};

// ── GET /api/registration-requests/stats/summary - Admin dashboard stats ──
exports.getStats = async (req, res, next) => {
  try {
    const pendingCount = await RegistrationRequest.countDocuments({
      status: 'pending',
    });
    const approvedCount = await RegistrationRequest.countDocuments({
      status: 'approved',
    });
    const rejectedCount = await RegistrationRequest.countDocuments({
      status: 'rejected',
    });
    const totalUsers = await User.countDocuments({ role: 'villager' });

    return ApiResponse.success(
      res,
      {
        pendingRequests: pendingCount,
        approvedRequests: approvedCount,
        rejectedRequests: rejectedCount,
        totalVillagerUsers: totalUsers,
      },
      'Stats retrieved successfully'
    );
  } catch (err) {
    next(err);
  }
};
