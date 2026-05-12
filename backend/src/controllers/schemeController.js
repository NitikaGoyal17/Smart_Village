// src/controllers/schemeController.js

const Scheme      = require('../models/Scheme');
const ApiResponse = require('../utils/apiResponse');

// ── GET /api/schemes ─────────────────────────────────────────
exports.getAll = async (req, res, next) => {
  try {
    const { category, status, level, search, highlighted } = req.query;
    const filter = { isActive: true };

    if (category)    filter.category       = category;
    if (status)      filter.status         = status;
    if (level)       filter.level          = level;
    if (highlighted) filter.isHighlighted  = highlighted === 'true';
    if (search)      filter.$or = [
      { title:       new RegExp(search, 'i') },
      { shortName:   new RegExp(search, 'i') },
      { description: new RegExp(search, 'i') },
      { ministry:    new RegExp(search, 'i') },
    ];

    const schemes = await Scheme.find(filter)
      .sort({ isHighlighted: -1, category: 1 })
      .lean();

    return ApiResponse.success(res, { count: schemes.length, schemes });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/schemes/:id ─────────────────────────────────────
exports.getOne = async (req, res, next) => {
  try {
    const scheme = await Scheme.findById(req.params.id);
    if (!scheme) return ApiResponse.notFound(res, 'Scheme not found');
    return ApiResponse.success(res, { scheme });
  } catch (err) {
    next(err);
  }
};

// ── POST /api/schemes ────────────────────────────────────────
exports.create = async (req, res, next) => {
  try {
    const scheme = await Scheme.create({ ...req.body, createdBy: req.user._id });
    return ApiResponse.created(res, { scheme }, 'Scheme added successfully');
  } catch (err) {
    next(err);
  }
};

// ── PUT /api/schemes/:id ─────────────────────────────────────
exports.update = async (req, res, next) => {
  try {
    const scheme = await Scheme.findByIdAndUpdate(
      req.params.id, req.body, { new: true, runValidators: true }
    );
    if (!scheme) return ApiResponse.notFound(res, 'Scheme not found');
    return ApiResponse.success(res, { scheme }, 'Scheme updated');
  } catch (err) {
    next(err);
  }
};

// ── DELETE /api/schemes/:id ──────────────────────────────────
exports.remove = async (req, res, next) => {
  try {
    const scheme = await Scheme.findByIdAndUpdate(
      req.params.id, { isActive: false }, { new: true }
    );
    if (!scheme) return ApiResponse.notFound(res, 'Scheme not found');
    return ApiResponse.success(res, {}, 'Scheme removed');
  } catch (err) {
    next(err);
  }
};

// ── GET /api/schemes/categories ──────────────────────────────
exports.getCategories = async (req, res, next) => {
  try {
    const cats = await Scheme.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 }, active: { $sum: { $cond: [{ $eq: ['$status','Active'] }, 1, 0] } } } },
      { $sort: { count: -1 } },
    ]);
    return ApiResponse.success(res, { categories: cats });
  } catch (err) {
    next(err);
  }
};
