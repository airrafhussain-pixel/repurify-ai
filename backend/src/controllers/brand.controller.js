const BrandProfile = require('../models/BrandProfile.model');
const {
  sendSuccess, sendCreated, sendNotFound, sendBadRequest
} = require('../utils/apiResponse');

/* ─────────────────────────────────────────────────────────────────────────────
   GET /api/brand
───────────────────────────────────────────────────────────────────────────── */
async function getAllProfiles(req, res, next) {
  try {
    const profiles = await BrandProfile.find({ userId: req.user.id })
      .sort({ isDefault: -1, createdAt: -1 })
      .select('-__v');
    return sendSuccess(res, { profiles });
  } catch (err) {
    next(err);
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
   POST /api/brand
───────────────────────────────────────────────────────────────────────────── */
async function createProfile(req, res, next) {
  try {
    const { name, tone, writingStyle, keywords, writingSample, avoidWords, isDefault } = req.body;

    // Limit free users to 2 profiles, pro to 10
    const count = await BrandProfile.countDocuments({ userId: req.user.id });
    if (count >= 10) {
      return sendBadRequest(res, 'Maximum of 10 brand profiles allowed');
    }

    const profile = await BrandProfile.create({
      userId: req.user.id,
      name:          name.trim(),
      tone:          tone          || 'professional',
      writingStyle:  writingStyle  || 'concise',
      keywords:      Array.isArray(keywords)   ? keywords   : [],
      avoidWords:    Array.isArray(avoidWords) ? avoidWords : [],
      writingSample: writingSample || null,
      isDefault:     isDefault     || false,
    });

    return sendCreated(res, { profile });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return sendBadRequest(res, Object.values(err.errors)[0].message);
    }
    next(err);
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
   GET /api/brand/:id
───────────────────────────────────────────────────────────────────────────── */
async function getProfileById(req, res, next) {
  try {
    const profile = await BrandProfile.findOne({ _id: req.params.id, userId: req.user.id });
    if (!profile) return sendNotFound(res, 'Brand profile not found');
    return sendSuccess(res, { profile });
  } catch (err) {
    next(err);
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
   PUT /api/brand/:id
───────────────────────────────────────────────────────────────────────────── */
async function updateProfile(req, res, next) {
  try {
    const profile = await BrandProfile.findOne({ _id: req.params.id, userId: req.user.id });
    if (!profile) return sendNotFound(res, 'Brand profile not found');

    const fields = ['name', 'tone', 'writingStyle', 'keywords', 'avoidWords', 'writingSample', 'isDefault'];
    fields.forEach(field => {
      if (req.body[field] !== undefined) {
        profile[field] = req.body[field];
      }
    });

    await profile.save();
    return sendSuccess(res, { profile });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return sendBadRequest(res, Object.values(err.errors)[0].message);
    }
    next(err);
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
   DELETE /api/brand/:id
───────────────────────────────────────────────────────────────────────────── */
async function deleteProfile(req, res, next) {
  try {
    const profile = await BrandProfile.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!profile) return sendNotFound(res, 'Brand profile not found');
    return sendSuccess(res, { message: 'Brand profile deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAllProfiles, createProfile, getProfileById, updateProfile, deleteProfile };
