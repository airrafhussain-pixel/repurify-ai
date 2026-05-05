const express = require('express');
const { body, query, validationResult } = require('express-validator');
const router  = express.Router();

const { protect }   = require('../middleware/auth.middleware');
const { aiLimiter } = require('../middleware/rateLimiter');
const {
  repurposeContent, getAllOutputs, getOutputById, updateOutput, deleteOutput
} = require('../controllers/repurpose.controller');

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: errors.array()[0].msg });
  }
  next();
}

router.use(protect);

// Core generation — also gets the AI rate limiter
router.post(
  '/',
  aiLimiter,
  [
    body('contentId').notEmpty().withMessage('contentId is required'),
    body('platforms')
      .isArray({ min: 1 }).withMessage('platforms must be a non-empty array'),
    body('platforms.*')
      .isIn(['linkedin', 'twitter_thread', 'newsletter', 'blog_summary', 'hook'])
      .withMessage('Invalid platform value'),
  ],
  validate,
  repurposeContent
);

router.get(
  '/outputs',
  [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
  ],
  validate,
  getAllOutputs
);

router.get('/outputs/:id',    getOutputById);
router.patch('/outputs/:id',  updateOutput);
router.delete('/outputs/:id', deleteOutput);

module.exports = router;
