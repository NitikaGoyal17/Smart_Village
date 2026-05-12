// src/routes/schemeRoutes.js
const router   = require('express').Router();
const ctrl     = require('../controllers/schemeController');
const { protect, authorize } = require('../middleware/auth');

// Public
router.get('/',            ctrl.getAll);
router.get('/categories',  ctrl.getCategories);
router.get('/:id',         ctrl.getOne);

// Admin only
router.use(protect);
router.post('/',      authorize('admin','sarpanch'), ctrl.create);
router.put('/:id',    authorize('admin','sarpanch'), ctrl.update);
router.delete('/:id', authorize('admin'),            ctrl.remove);

module.exports = router;
