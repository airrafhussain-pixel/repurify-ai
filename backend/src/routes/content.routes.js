const express = require('express');
const { body, query, validationResult } = require('express-validator');
const router  = express.Router();

const { protect } = require('../middleware/auth.middleware');
const {
  getAllContent, createContent, getContentById, updateContent, deleteContent
} = require('../controllers/content.controller');

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: errors.array()[0].msg });
  }
  next();
}

router.use(protect);

router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be 1–100'),
  ],
  validate,
  getAllContent
);

router.post(
  '/',
  [
    body('inputType')
      .isIn(['text', 'url', 'transcript'])
      .withMessage('inputType must be text, url, or transcript'),
    body('rawContent')
      .trim().notEmpty().withMessage('Content body is required')
      .isLength({ max: 50000 }).withMessage('Content cannot exceed 50,000 characters'),
    body('title').optional().trim().isLength({ max: 200 }),
  ],
  validate,
  createContent
);

router.get('/:id',    getContentById);
router.patch('/:id',  updateContent);
router.delete('/:id', deleteContent);

module.exports = router;
