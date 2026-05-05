const express = require('express');
const { body, validationResult } = require('express-validator');
const router  = express.Router();

const { protect } = require('../middleware/auth.middleware');
const {
  getAllProfiles, createProfile, getProfileById, updateProfile, deleteProfile
} = require('../controllers/brand.controller');

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: errors.array()[0].msg });
  }
  next();
}

const profileValidation = [
  body('name')
    .trim().notEmpty().withMessage('Profile name is required')
    .isLength({ max: 80 }).withMessage('Name cannot exceed 80 characters'),
  body('tone')
    .optional()
    .isIn(['professional', 'casual', 'authoritative', 'friendly', 'witty', 'inspirational'])
    .withMessage('Invalid tone value'),
  body('writingStyle')
    .optional()
    .isIn(['concise', 'detailed', 'storytelling', 'data-driven', 'conversational'])
    .withMessage('Invalid writing style'),
  body('keywords')
    .optional().isArray().withMessage('Keywords must be an array'),
  body('avoidWords')
    .optional().isArray().withMessage('avoidWords must be an array'),
  body('writingSample')
    .optional().isLength({ max: 2000 }).withMessage('Writing sample cannot exceed 2,000 characters'),
];

router.use(protect);

router.get('/',       getAllProfiles);
router.post('/',      profileValidation, validate, createProfile);
router.get('/:id',    getProfileById);
router.put('/:id',    profileValidation, validate, updateProfile);
router.delete('/:id', deleteProfile);

module.exports = router;
