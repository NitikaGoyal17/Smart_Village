// src/controllers/analyticsController.js
// ─────────────────────────────────────────────────────────────
// Data Science / Analytics module
// Aggregation pipelines for dashboard metrics & trend analysis
// ─────────────────────────────────────────────────────────────

const Complaint     = require('../models/Complaint');
const Infrastructure= require('../models/Infrastructure');
const Scheme        = require('../models/Scheme');
const VillageData   = require('../models/VillageData');
const User          = require('../models/User');
const ApiResponse   = require('../utils/apiResponse');

// ── GET /api/analytics/dashboard ─────────────────────────────
// Master dashboard summary — all KPIs in one call
exports.getDashboardSummary = async (req, res, next) => {
  try {
    const [
      complaintStats,
      infraStats,
      schemeStats,
      userStats,
      latestVillageData,
      recentComplaints,
    ] = await Promise.all([

      // Complaint aggregation
      Complaint.aggregate([
        { $match: { isActive: true } },
        {
          $group: {
            _id:       '$status',
            count:     { $sum: 1 },
            avgDaysToResolve: {
              $avg: {
                $cond: [
                  { $and: ['$resolvedAt', '$createdAt'] },
                  { $divide: [{ $subtract: ['$resolvedAt', '$createdAt'] }, 86400000] },
                  null,
                ],
              },
            },
          },
        },
      ]),

      // Infrastructure by status
      Infrastructure.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),

      // Schemes by status
      Scheme.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),

      // Users by role
      User.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$role', count: { $sum: 1 } } },
      ]),

      // Latest village data snapshot
      VillageData.findOne().sort({ recordedAt: -1 }).lean(),

      // 5 most recent complaints
      Complaint.find({ isActive: true })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('complaintId title category status priority village createdAt')
        .lean(),
    ]);

    // Flatten complaint stats
    const complaints = {
      total: 0, Pending: 0, Acknowledged: 0,
      'In Progress': 0, Resolved: 0, Rejected: 0, Closed: 0,
      avgResolutionDays: 0,
    };
    complaintStats.forEach(s => {
      complaints[s._id] = s.count;
      complaints.total += s.count;
      if (s._id === 'Resolved' && s.avgDaysToResolve) {
        complaints.avgResolutionDays = Math.round(s.avgDaysToResolve * 10) / 10;
      }
    });
    complaints.active = complaints.Pending + complaints.Acknowledged + complaints['In Progress'];
    complaints.resolutionRate = complaints.total
      ? Math.round((complaints.Resolved / complaints.total) * 100)
      : 0;

    // Flatten infra stats
    const infrastructure = {};
    infraStats.forEach(s => { infrastructure[s._id] = s.count; });
    infrastructure.total = infraStats.reduce((a, s) => a + s.count, 0);

    // Flatten scheme stats
    const schemes = {};
    schemeStats.forEach(s => { schemes[s._id] = s.count; });
    schemes.total = schemeStats.reduce((a, s) => a + s.count, 0);

    // Flatten user stats
    const users = {};
    userStats.forEach(s => { users[s._id] = s.count; });
    users.total = userStats.reduce((a, s) => a + s.count, 0);

    return ApiResponse.success(res, {
      complaints,
      infrastructure,
      schemes,
      users,
      villageData: latestVillageData,
      recentComplaints,
    });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/analytics/complaints/trend ──────────────────────
// Monthly complaint trend for last N months
exports.getComplaintTrend = async (req, res, next) => {
  try {
    const months = parseInt(req.query.months) || 6;
    const since  = new Date();
    since.setMonth(since.getMonth() - months);

    const trend = await Complaint.aggregate([
      { $match: { createdAt: { $gte: since }, isActive: true } },
      {
        $group: {
          _id: {
            year:  { $year:  '$createdAt' },
            month: { $month: '$createdAt' },
          },
          filed:    { $sum: 1 },
          resolved: {
            $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] },
          },
          pending: {
            $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] },
          },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      {
        $project: {
          _id:      0,
          year:     '$_id.year',
          month:    '$_id.month',
          filed:    1,
          resolved: 1,
          pending:  1,
          label: {
            $concat: [
              { $arrayElemAt: [
                ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
                { $subtract: ['$_id.month', 1] },
              ]},
              ' ',
              { $toString: '$_id.year' },
            ],
          },
        },
      },
    ]);

    return ApiResponse.success(res, { months, trend });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/analytics/complaints/by-category ────────────────
exports.getComplaintsByCategory = async (req, res, next) => {
  try {
    const data = await Complaint.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id:      '$category',
          total:    { $sum: 1 },
          resolved: { $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] } },
          pending:  { $sum: { $cond: [{ $eq: ['$status', 'Pending']  }, 1, 0] } },
        },
      },
      { $sort: { total: -1 } },
    ]);
    return ApiResponse.success(res, { categories: data });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/analytics/complaints/by-village ─────────────────
exports.getComplaintsByVillage = async (req, res, next) => {
  try {
    const data = await Complaint.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id:   '$village',
          total: { $sum: 1 },
          open:  { $sum: { $cond: [{ $in: ['$status', ['Pending','In Progress','Acknowledged']] }, 1, 0] } },
        },
      },
      { $sort: { total: -1 } },
      { $limit: 20 },
    ]);
    return ApiResponse.success(res, { villages: data });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/analytics/complaints/by-priority ────────────────
exports.getComplaintsByPriority = async (req, res, next) => {
  try {
    const data = await Complaint.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$priority', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    return ApiResponse.success(res, { priorities: data });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/analytics/infrastructure/coverage ───────────────
exports.getInfrastructureCoverage = async (req, res, next) => {
  try {
    const data = await Infrastructure.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id:             '$type',
          count:           { $sum: 1 },
          avgCoverage:     { $avg: '$coveragePercent' },
          operational:     { $sum: { $cond: [{ $eq: ['$status', 'Operational'] }, 1, 0] } },
          offline:         { $sum: { $cond: [{ $eq: ['$status', 'Offline']      }, 1, 0] } },
          undermaintenance:{ $sum: { $cond: [{ $eq: ['$status', 'Under Maintenance'] }, 1, 0] } },
        },
      },
      { $sort: { _id: 1 } },
    ]);
    return ApiResponse.success(res, { coverage: data });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/analytics/village/trends ────────────────────────
// Time-series population & infrastructure trend from VillageData
exports.getVillageTrends = async (req, res, next) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const trends = await VillageData.find({ recordedAt: { $gte: since } })
      .sort({ recordedAt: 1 })
      .select('village recordedAt waterTankLevel electricityHours population households')
      .lean();

    return ApiResponse.success(res, { days, trends });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/analytics/water/level-history ───────────────────
exports.getWaterLevelHistory = async (req, res, next) => {
  try {
    const days  = parseInt(req.query.days) || 7;
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const history = await VillageData.find({ recordedAt: { $gte: since } })
      .sort({ recordedAt: 1 })
      .select('recordedAt waterTankLevel waterSupplyHours householdsWithTap')
      .lean();

    const avg = history.reduce((a, r) => a + (r.waterTankLevel || 0), 0) / (history.length || 1);

    return ApiResponse.success(res, {
      days,
      history,
      averageLevel: Math.round(avg),
    });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/analytics/summary/report ────────────────────────
// Full analytics report for export / Angular Data Analytics view
exports.getFullReport = async (req, res, next) => {
  try {
    const [
      complaintByCategory,
      complaintByPriority,
      complaintByVillage,
      infraCoverage,
      monthlyTrend,
      latestData,
    ] = await Promise.all([
      Complaint.aggregate([{ $match:{ isActive:true } },{ $group:{ _id:'$category', count:{ $sum:1 } } }]),
      Complaint.aggregate([{ $match:{ isActive:true } },{ $group:{ _id:'$priority', count:{ $sum:1 } } }]),
      Complaint.aggregate([{ $match:{ isActive:true } },{ $group:{ _id:'$village',  count:{ $sum:1 } } },{ $sort:{ count:-1 } },{ $limit:10 }]),
      Infrastructure.aggregate([{ $match:{ isActive:true } },{ $group:{ _id:'$type', avgCoverage:{ $avg:'$coveragePercent' }, count:{ $sum:1 } } }]),
      Complaint.aggregate([
        { $match:{ isActive:true, createdAt:{ $gte: new Date(Date.now() - 180*24*60*60*1000) } } },
        { $group:{ _id:{ year:{ $year:'$createdAt' }, month:{ $month:'$createdAt' } }, filed:{ $sum:1 }, resolved:{ $sum:{ $cond:[{ $eq:['$status','Resolved'] },1,0] } } } },
        { $sort:{ '_id.year':1,'_id.month':1 } },
      ]),
      VillageData.findOne().sort({ recordedAt:-1 }).lean(),
    ]);

    return ApiResponse.success(res, {
      generatedAt:          new Date().toISOString(),
      complaintByCategory,
      complaintByPriority,
      complaintByVillage,
      infraCoverage,
      monthlyTrend,
      latestVillageData:    latestData,
    });
  } catch (err) {
    next(err);
  }
};
