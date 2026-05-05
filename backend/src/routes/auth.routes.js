const express    = require('express');
const { body, validationResult } = require('express-validator');
const router     = express.Router();

const { authLimiter }          = require('../middleware/rateLimiter');
const { protect }              = require('../middleware/auth.middleware');
const { register, login, logout, getMe, updateMe } = require('../controllers/auth.controller');

/* ── Validation middleware factory ─────────────────────────────────────────── */
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg, // return first error message
      errors:  errors.array(),
    });
  }
  next();
}

/* ── Routes ─────────────────────────────────────────────────────────────────── */

// Register
router.post(
  '/register',
  authLimiter,
  [
    body('name')
      .trim().notEmpty().withMessage('Name is required')
      .isLength({ max: 80 }).withMessage('Name cannot exceed 80 characters'),
    body('email')
      .isEmail().withMessage('Please provide a valid email')
      .normalizeEmail(),
    body('password')
      .isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  ],
  validate,
  register
);

// Login
router.post(
  '/login',
  authLimiter,
  [
    body('email').isEmail().withMessage('Please provide a valid email').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validate,
  login
);

// Logout (stateless — no body needed)
router.post('/logout', logout);

// Get current user
router.get('/me', protect, getMe);

// Update current user
router.patch(
  '/me',
  protect,
  [
    body('name').optional().trim().isLength({ min: 1, max: 80 }).withMessage('Name must be 1–80 characters'),
    body('newPassword').optional().isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  ],
  validate,
  updateMe
);

module.exports = router;
