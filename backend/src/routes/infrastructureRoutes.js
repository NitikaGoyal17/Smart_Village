// src/routes/infrastructureRoutes.js
const router   = require('express').Router();
const ctrl     = require('../controllers/infrastructureController');
const { protect, authorize } = require('../middleware/auth');

// Public read
router.get('/',    ctrl.getAll);
router.get('/:id', ctrl.getOne);

// Admin / Officer only writes
router.use(protect);
router.post('/',   authorize('admin','sarpanch','officer'), ctrl.create);
router.put('/:id', authorize('admin','sarpanch','officer'), ctrl.update);
router.delete('/:id', authorize('admin','sarpanch'),        ctrl.remove);
router.post('/:id/maintenance', authorize('admin','sarpanch','officer'), ctrl.addMaintenanceLog);

module.exports = router;
