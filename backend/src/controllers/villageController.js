// src/controllers/villageController.js

const VillageData = require('../models/VillageData');
const ApiResponse = require('../utils/apiResponse');

// ── GET /api/village/latest ──────────────────────────────────
// Latest snapshot for each unique village
exports.getLatest = async (req, res, next) => {
  try {
    const data = await VillageData.aggregate([
      { $sort:  { recordedAt: -1 } },
      { $group: { _id: '$village', doc: { $first: '$$ROOT' } } },
      { $replaceRoot: { newRoot: '$doc' } },
      { $sort: { village: 1 } },
    ]);
    return ApiResponse.success(res, { count: data.length, villages: data });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/village/:village/history ────────────────────────
exports.getHistory = async (req, res, next) => {
  try {
    const days  = parseInt(req.query.days) || 30;
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const history = await VillageData.find({
      village:    new RegExp(req.params.village, 'i'),
      recordedAt: { $gte: since },
    }).sort({ recordedAt: 1 }).lean();

    return ApiResponse.success(res, { village: req.params.village, days, history });
  } catch (err) {
    next(err);
  }
};

// ── POST /api/village/snapshot ───────────────────────────────
// Push a new data snapshot (called by IoT devices or cron)
exports.createSnapshot = async (req, res, next) => {
  try {
    const snapshot = await VillageData.create(req.body);
    return ApiResponse.created(res, { snapshot }, 'Snapshot recorded');
  } catch (err) {
    next(err);
  }
};

// ── PUT /api/village/snapshot/:id ────────────────────────────
exports.updateSnapshot = async (req, res, next) => {
  try {
    const snapshot = await VillageData.findByIdAndUpdate(
      req.params.id, req.body, { new: true, runValidators: true }
    );
    if (!snapshot) return ApiResponse.notFound(res, 'Snapshot not found');
    return ApiResponse.success(res, { snapshot }, 'Snapshot updated');
  } catch (err) {
    next(err);
  }
};

// ── GET /api/village/water-level ─────────────────────────────
// Quick water level endpoint for real-time dashboard widget
exports.getWaterLevel = async (req, res, next) => {
  try {
    const latest = await VillageData.findOne()
      .sort({ recordedAt: -1 })
      .select('village waterTankLevel waterSupplyHours householdsWithTap recordedAt');

    const status =
      (latest?.waterTankLevel || 0) > 60 ? 'Normal' :
      (latest?.waterTankLevel || 0) > 30 ? 'Low'    : 'Critical';

    return ApiResponse.success(res, { waterLevel: latest, status });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/village/electricity ─────────────────────────────
exports.getElectricityStatus = async (req, res, next) => {
  try {
    const latest = await VillageData.findOne()
      .sort({ recordedAt: -1 })
      .select('village electricityHours loadSheddingHours householdsElectrified solarPanelsInstalled recordedAt');

    return ApiResponse.success(res, { electricity: latest });
  } catch (err) {
    next(err);
  }
};
