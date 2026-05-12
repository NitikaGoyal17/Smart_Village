// src/routes/complaintRoutes.js
const router        = require('express').Router();
const { body }      = require('express-validator');
const ctrl          = require('../controllers/complaintController');
const { protect, authorize, optionalAuth } = require('../middleware/auth');
const upload        = require('../middleware/upload');
const validate      = require('../middleware/validate');

const createRules = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('phone').matches(/^[6-9]\d{9}$/).withMessage('Valid 10-digit phone number required'),
  body('village').trim().notEmpty().withMessage('Village is required'),
  body('category').notEmpty().withMessage('Category is required'),
  body('title').trim().isLength({ min:6, max:120 }).withMessage('Title must be 6–120 characters'),
  body('description').trim().isLength({ min:20, max:1000 }).withMessage('Description must be 20–1000 characters'),
  body('priority').optional().isIn(['Low','Medium','High','Critical']).withMessage('Invalid priority'),
];

const statusRules = [
  body('status').isIn(['Pending','Acknowledged','In Progress','Resolved','Rejected','Closed'])
    .withMessage('Invalid status value'),
];

// Public — anyone can file a complaint (with or without login)
router.post('/', optionalAuth, upload.array('attachments', 5), createRules, validate, ctrl.createComplaint);

// Protected routes
router.use(protect);

router.get('/',    ctrl.getAllComplaints);
router.get('/:id', ctrl.getComplaint);
router.put('/:id', authorize('admin','sarpanch','officer'), ctrl.updateComplaint);
router.delete('/:id', authorize('admin','sarpanch'), ctrl.deleteComplaint);
router.put('/:id/status',   authorize('admin','sarpanch','officer'), statusRules, validate, ctrl.updateStatus);
router.post('/:id/feedback', ctrl.submitFeedback);

module.exports = router;
