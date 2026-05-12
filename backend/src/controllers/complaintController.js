// src/controllers/complaintController.js

const Complaint   = require('../models/Complaint');
const ApiResponse = require('../utils/apiResponse');
const logger      = require('../utils/logger');

// ── Helper: build filter query ────────────────────────────────
const buildFilter = (query) => {
  const filter = { isActive: true };
  if (query.status)   filter.status   = query.status;
  if (query.category) filter.category = query.category;
  if (query.priority) filter.priority = query.priority;
  if (query.village)  filter.village  = new RegExp(query.village, 'i');
  if (query.userId)   filter.userId   = query.userId;
  if (query.search) {
    filter.$or = [
      { title:       new RegExp(query.search, 'i') },
      { description: new RegExp(query.search, 'i') },
      { name:        new RegExp(query.search, 'i') },
      { complaintId: new RegExp(query.search, 'i') },
    ];
  }
  if (query.from || query.to) {
    filter.createdAt = {};
    if (query.from) filter.createdAt.$gte = new Date(query.from);
    if (query.to)   filter.createdAt.$lte = new Date(query.to);
  }
  return filter;
};

// ── POST /api/complaints ─────────────────────────────────────
exports.createComplaint = async (req, res, next) => {
  try {
    const data = { ...req.body };

    // Attach logged-in user if available
    if (req.user) data.userId = req.user._id;

    // Attach uploaded files
    if (req.files?.length) {
      data.attachments = req.files.map(f => ({
        filename:     f.filename,
        originalName: f.originalname,
        url:          `/uploads/${f.filename}`,
        mimetype:     f.mimetype,
        size:         f.size,
      }));
    }

    const complaint = await Complaint.create(data);
    logger.info(`Complaint created: ${complaint.complaintId} by ${data.name}`);

    return ApiResponse.created(res, { complaint }, 'Complaint registered successfully');
  } catch (err) {
    next(err);
  }
};

// ── GET /api/complaints ──────────────────────────────────────
exports.getAllComplaints = async (req, res, next) => {
  try {
    const page   = Math.max(parseInt(req.query.page)  || 1, 1);
    const limit  = Math.min(parseInt(req.query.limit) || 10, 100);
    const skip   = (page - 1) * limit;
    const sortBy = req.query.sortBy || 'createdAt';
    const order  = req.query.order === 'asc' ? 1 : -1;

    // Villagers can only see their own complaints
    let filter = buildFilter(req.query);
    if (req.user?.role === 'villager') filter.userId = req.user._id;

    const [complaints, total] = await Promise.all([
      Complaint.find(filter)
        .sort({ [sortBy]: order })
        .skip(skip)
        .limit(limit)
        .populate('assignedTo', 'name username role')
        .lean(),
      Complaint.countDocuments(filter),
    ]);

    return ApiResponse.paginated(res, complaints, page, limit, total);
  } catch (err) {
    next(err);
  }
};

// ── GET /api/complaints/:id ──────────────────────────────────
exports.getComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findOne({
      $or: [{ _id: req.params.id }, { complaintId: req.params.id }],
      isActive: true,
    }).populate('assignedTo userId', 'name username role phone');

    if (!complaint) return ApiResponse.notFound(res, 'Complaint not found');

    return ApiResponse.success(res, { complaint });
  } catch (err) {
    next(err);
  }
};

// ── PUT /api/complaints/:id/status ────────────────────────────
exports.updateStatus = async (req, res, next) => {
  try {
    const { status, remark, assignedTo } = req.body;

    const complaint = await Complaint.findOne({
      $or: [{ _id: req.params.id }, { complaintId: req.params.id }],
    });
    if (!complaint) return ApiResponse.notFound(res, 'Complaint not found');

    // Append to status history
    complaint.statusHistory.push({
      status,
      remark: remark || '',
      updatedBy: req.user._id,
    });

    complaint.status = status;
    if (assignedTo) complaint.assignedTo = assignedTo;
    if (status === 'Resolved') {
      complaint.resolvedAt = new Date();
      complaint.resolutionNote = remark;
    }

    await complaint.save();
    logger.info(`Complaint ${complaint.complaintId} → ${status} by ${req.user.username}`);

    return ApiResponse.success(res, { complaint }, 'Status updated');
  } catch (err) {
    next(err);
  }
};

// ── PUT /api/complaints/:id ───────────────────────────────────
exports.updateComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!complaint) return ApiResponse.notFound(res, 'Complaint not found');
    return ApiResponse.success(res, { complaint }, 'Complaint updated');
  } catch (err) {
    next(err);
  }
};

// ── DELETE /api/complaints/:id ────────────────────────────────
exports.deleteComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!complaint) return ApiResponse.notFound(res, 'Complaint not found');
    return ApiResponse.success(res, {}, 'Complaint deleted');
  } catch (err) {
    next(err);
  }
};

// ── POST /api/complaints/:id/feedback ────────────────────────
exports.submitFeedback = async (req, res, next) => {
  try {
    const { rating, feedback } = req.body;
    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { rating, feedback },
      { new: true }
    );
    if (!complaint) return ApiResponse.notFound(res, 'Complaint not found');
    return ApiResponse.success(res, { complaint }, 'Feedback submitted');
  } catch (err) {
    next(err);
  }
};
