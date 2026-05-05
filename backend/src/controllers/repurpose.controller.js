const Content      = require('../models/Content.model');
const Output       = require('../models/Output.model');
const User         = require('../models/User.model');
const BrandProfile = require('../models/BrandProfile.model');
const { generateMultiple } = require('../services/ai/gemini.service');
const { scoreOutput }      = require('../services/ai/scoring.service');
const { getSupportedPlatforms } = require('../services/ai/promptEngine');
const {
  sendSuccess, sendCreated, sendNotFound, sendBadRequest, sendError
} = require('../utils/apiResponse');

const PLAN_LIMITS = { free: 10, pro: 100, agency: Infinity };

/* ─────────────────────────────────────────────────────────────────────────────
   POST /api/repurpose
   Body: { contentId, platforms[], brandProfileId? }
───────────────────────────────────────────────────────────────────────────── */
async function repurposeContent(req, res, next) {
  try {
    const { contentId, platforms, brandProfileId } = req.body;

    // ── Validate platforms ───────────────────────────────────────────────────
    const supported = getSupportedPlatforms();
    if (!platforms?.length) {
      return sendBadRequest(res, 'Select at least one output platform');
    }
    const invalid = platforms.filter(p => !supported.includes(p));
    if (invalid.length) {
      return sendBadRequest(res, `Unsupported platform(s): ${invalid.join(', ')}`);
    }

    // ── Load content ─────────────────────────────────────────────────────────
    const content = await Content.findOne({ _id: contentId, userId: req.user.id });
    if (!content) return sendNotFound(res, 'Content not found');

    // ── Check usage quota ─────────────────────────────────────────────────────
    const user = await User.findById(req.user.id);
    user.checkAndResetUsage();
    const limit = PLAN_LIMITS[user.plan] ?? 10;
    if (user.usage.repurposesThisMonth >= limit) {
      return res.status(429).json({
        success: false,
        message: `Monthly limit of ${limit} repurposes reached. Upgrade your plan to continue.`,
      });
    }

    // ── Load brand profile if provided ────────────────────────────────────────
    let brandProfile = null;
    if (brandProfileId) {
      brandProfile = await BrandProfile.findOne({ _id: brandProfileId, userId: req.user.id });
      // Silently ignore invalid brandProfileId — don't fail the whole request
    }

    // ── Mark content as processing ────────────────────────────────────────────
    content.status = 'processing';
    await content.save();

    // ── Call Gemini ───────────────────────────────────────────────────────────
    let generatedMap;
    try {
      generatedMap = await generateMultiple(platforms, content.rawContent, brandProfile);
    } catch (aiError) {
      content.status = 'failed';
      await content.save();
      console.error('Gemini generation error:', aiError);
      return sendError(res, 'AI generation failed. Please try again.', 503);
    }

    // ── Persist outputs + score each one ─────────────────────────────────────
    const outputDocs = await Promise.all(
      Object.entries(generatedMap)
        .filter(([, text]) => text)
        .map(([platform, generatedText]) => {
          const score = scoreOutput(generatedText, platform);
          return Output.create({
            userId:        req.user.id,
            contentId:     content._id,
            platform,
            generatedText,
            score,
          });
        })
    );

    // ── Update content status + user usage ────────────────────────────────────
    content.status = 'done';
    await content.save();

    user.usage.repurposesThisMonth += 1;
    await user.save();

    return sendCreated(res, {
      message:  `Generated ${outputDocs.length} output(s) successfully`,
      outputs:  outputDocs,
      usage: {
        used:  user.usage.repurposesThisMonth,
        limit: limit === Infinity ? null : limit,
      },
    });
  } catch (err) {
    next(err);
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
   GET /api/repurpose/outputs
   All outputs for the authenticated user
───────────────────────────────────────────────────────────────────────────── */
async function getAllOutputs(req, res, next) {
  try {
    const { page = 1, limit = 20, platform, contentId } = req.query;
    const filter = { userId: req.user.id };
    if (platform)  filter.platform  = platform;
    if (contentId) filter.contentId = contentId;

    const [outputs, total] = await Promise.all([
      Output.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit))
        .populate('contentId', 'title inputType')
        .select('-__v'),
      Output.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      outputs,
      pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
   GET /api/repurpose/outputs/:id
───────────────────────────────────────────────────────────────────────────── */
async function getOutputById(req, res, next) {
  try {
    const output = await Output.findOne({ _id: req.params.id, userId: req.user.id })
      .populate('contentId', 'title inputType');
    if (!output) return sendNotFound(res, 'Output not found');
    return sendSuccess(res, { output });
  } catch (err) {
    next(err);
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
   PATCH /api/repurpose/outputs/:id
   Toggle isFavorited, or set scheduledAt
───────────────────────────────────────────────────────────────────────────── */
async function updateOutput(req, res, next) {
  try {
    const { isFavorited, scheduledAt } = req.body;
    const output = await Output.findOne({ _id: req.params.id, userId: req.user.id });
    if (!output) return sendNotFound(res, 'Output not found');

    if (isFavorited !== undefined) output.isFavorited = isFavorited;
    if (scheduledAt !== undefined) output.scheduledAt = scheduledAt ? new Date(scheduledAt) : null;

    await output.save();
    return sendSuccess(res, { output });
  } catch (err) {
    next(err);
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
   DELETE /api/repurpose/outputs/:id
───────────────────────────────────────────────────────────────────────────── */
async function deleteOutput(req, res, next) {
  try {
    const output = await Output.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!output) return sendNotFound(res, 'Output not found');
    return sendSuccess(res, { message: 'Output deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  repurposeContent, getAllOutputs, getOutputById, updateOutput, deleteOutput
};
