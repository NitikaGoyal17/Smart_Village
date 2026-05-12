// src/routes/authRoutes.js
const router   = require('express').Router();
const { body } = require('express-validator');
const ctrl     = require('../controllers/authController');
const { protect }  = require('../middleware/auth');
const validate     = require('../middleware/validate');

// Validation rules
const registerRules = [
  body('name').trim().isLength({ min:2, max:80 }).withMessage('Name must be 2–80 chars'),
  body('username').trim().isLength({ min:3, max:30 }).withMessage('Username must be 3–30 chars')
    .matches(/^[a-zA-Z0-9_]+$/).withMessage('Username may only contain letters, numbers, underscores'),
  body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
  body('password').isLength({ min:6 }).withMessage('Password must be at least 6 characters'),
  body('phone').optional().matches(/^[6-9]\d{9}$/).withMessage('Invalid Indian phone number'),
];

const loginRules = [
  body('username').trim().notEmpty().withMessage('Username is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

const changePassRules = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min:6 }).withMessage('New password must be at least 6 characters'),
];

const forgotPassRules = [
  body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
];

const resetPassRules = [
  body('token').notEmpty().withMessage('Reset token is required'),
  body('newPassword').isLength({ min:6 }).withMessage('New password must be at least 6 characters'),
];

// Public routes
router.post('/register',         registerRules, validate, ctrl.register);
router.post('/login',            loginRules,    validate, ctrl.login);
router.post('/forgot-password',  forgotPassRules, validate, ctrl.forgotPassword);
router.post('/reset-password',   resetPassRules, validate, ctrl.resetPassword);

// Protected routes
router.use(protect);
router.get('/me',              ctrl.getMe);
router.post('/logout',         ctrl.logout);
router.put('/update-profile',  ctrl.updateProfile);
router.put('/change-password', changePassRules, validate, ctrl.changePassword);

module.exports = router;
