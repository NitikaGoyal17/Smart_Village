// src/routes/analyticsRoutes.js
const router = require('express').Router();
const ctrl   = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/auth');

// All analytics require authentication (at minimum villager)
router.use(protect);

router.get('/dashboard',               ctrl.getDashboardSummary);
router.get('/complaints/trend',        ctrl.getComplaintTrend);
router.get('/complaints/by-category',  ctrl.getComplaintsByCategory);
router.get('/complaints/by-village',   ctrl.getComplaintsByVillage);
router.get('/complaints/by-priority',  ctrl.getComplaintsByPriority);
router.get('/infrastructure/coverage', ctrl.getInfrastructureCoverage);
router.get('/village/trends',          ctrl.getVillageTrends);
router.get('/water/level-history',     ctrl.getWaterLevelHistory);
router.get('/summary/report', authorize('admin','sarpanch','officer'), ctrl.getFullReport);

module.exports = router;
