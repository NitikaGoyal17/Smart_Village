// src/routes/registrationRoutes.js
// ─────────────────────────────────────────────────────────────
// Registration request routes
// ─────────────────────────────────────────────────────────────

const express = require('express');
const { body } = require('express-validator');
const ctrl = require('../controllers/registrationController');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// ── Validation rules ──────────────────────────────────────────
const submitRules = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('aadhar').trim().notEmpty().withMessage('Aadhar is required').matches(/^\d{12}$/).withMessage('Aadhar must be 12 digits'),
  body('email').optional({ checkFalsy: true }).isEmail().withMessage('Valid email is required'),
  body('phone').matches(/^[6-9]\d{9}$/).withMessage('Valid phone number is required'),
  body('village').trim().notEmpty().withMessage('Village is required'),
];

const approveRules = [
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

const rejectRules = [
  body('reason').optional().trim(),
];

// ── Public routes ─────────────────────────────────────────────
router.post('/submit', submitRules, validate, ctrl.submitRequest);

// ── Admin-only routes ─────────────────────────────────────────
router.use(protect);
router.use(authorize('admin'));

// Admin endpoints
router.get('/', ctrl.getAllRequests);
router.get('/stats/summary', ctrl.getStats);
router.get('/:id', ctrl.getRequestById);
router.post('/:id/approve', approveRules, validate, ctrl.approveRequest);
router.post('/:id/reject', rejectRules, validate, ctrl.rejectRequest);

module.exports = router;
