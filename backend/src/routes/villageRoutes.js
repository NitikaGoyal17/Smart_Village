// src/routes/villageRoutes.js
const router = require('express').Router();
const ctrl   = require('../controllers/villageController');
const { protect, authorize } = require('../middleware/auth');

// Public reads
router.get('/latest',      ctrl.getLatest);
router.get('/water-level', ctrl.getWaterLevel);
router.get('/electricity',  ctrl.getElectricityStatus);
router.get('/:village/history', ctrl.getHistory);

// Protected writes
router.use(protect);
router.post('/snapshot',      authorize('admin','sarpanch','officer'), ctrl.createSnapshot);
router.put('/snapshot/:id',   authorize('admin','sarpanch','officer'), ctrl.updateSnapshot);

module.exports = router;
