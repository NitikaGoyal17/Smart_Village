// src/routes/userRoutes.js — Admin-only user management
const router = require('express').Router();
const ctrl   = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('admin'));

router.get('/',                ctrl.getAll);
router.get('/:id',             ctrl.getOne);
router.put('/:id',             ctrl.update);
router.delete('/:id',          ctrl.remove);
router.put('/:id/role',        ctrl.changeRole);
router.put('/:id/activate',    ctrl.activate);
router.put('/:id/deactivate',  ctrl.deactivate);

module.exports = router;
