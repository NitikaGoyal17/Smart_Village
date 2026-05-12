// src/controllers/infrastructureController.js

const Infrastructure = require('../models/Infrastructure');
const ApiResponse    = require('../utils/apiResponse');

// ── GET /api/infrastructure ───────────────────────────────────
exports.getAll = async (req, res, next) => {
  try {
    const { type, status, village, search } = req.query;
    const filter = { isActive: true };
    if (type)    filter.type    = type;
    if (status)  filter.status  = status;
    if (village) filter.village = new RegExp(village, 'i');
    if (search)  filter.$or = [
      { name:    new RegExp(search, 'i') },
      { type:    new RegExp(search, 'i') },
      { village: new RegExp(search, 'i') },
    ];

    const list = await Infrastructure.find(filter)
      .sort({ type: 1, name: 1 })
      .populate('createdBy', 'name')
      .lean();

    return ApiResponse.success(res, { count: list.length, infrastructure: list });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/infrastructure/:id ───────────────────────────────
exports.getOne = async (req, res, next) => {
  try {
    const item = await Infrastructure.findById(req.params.id)
      .populate('createdBy updatedBy', 'name username');
    if (!item) return ApiResponse.notFound(res, 'Infrastructure record not found');
    return ApiResponse.success(res, { infrastructure: item });
  } catch (err) {
    next(err);
  }
};

// ── POST /api/infrastructure ──────────────────────────────────
exports.create = async (req, res, next) => {
  try {
    const item = await Infrastructure.create({
      ...req.body,
      createdBy: req.user._id,
    });
    return ApiResponse.created(res, { infrastructure: item }, 'Infrastructure record created');
  } catch (err) {
    next(err);
  }
};

// ── PUT /api/infrastructure/:id ───────────────────────────────
exports.update = async (req, res, next) => {
  try {
    const item = await Infrastructure.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedBy: req.user._id },
      { new: true, runValidators: true }
    );
    if (!item) return ApiResponse.notFound(res, 'Infrastructure record not found');
    return ApiResponse.success(res, { infrastructure: item }, 'Updated successfully');
  } catch (err) {
    next(err);
  }
};

// ── DELETE /api/infrastructure/:id ────────────────────────────
exports.remove = async (req, res, next) => {
  try {
    const item = await Infrastructure.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!item) return ApiResponse.notFound(res, 'Infrastructure record not found');
    return ApiResponse.success(res, {}, 'Record deleted');
  } catch (err) {
    next(err);
  }
};

// ── POST /api/infrastructure/:id/maintenance ──────────────────
exports.addMaintenanceLog = async (req, res, next) => {
  try {
    const item = await Infrastructure.findById(req.params.id);
    if (!item) return ApiResponse.notFound(res, 'Infrastructure record not found');

    item.maintenanceLogs.push(req.body);
    item.lastInspected = new Date();
    await item.save();

    return ApiResponse.success(res, { infrastructure: item }, 'Maintenance log added');
  } catch (err) {
    next(err);
  }
};
