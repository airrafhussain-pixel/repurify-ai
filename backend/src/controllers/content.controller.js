const Content = require('../models/Content.model');
const {
  sendSuccess, sendCreated, sendNotFound, sendBadRequest, sendError
} = require('../utils/apiResponse');

/* ─────────────────────────────────────────────────────────────────────────────
   GET /api/content
   Returns all content for the authenticated user, newest first
───────────────────────────────────────────────────────────────────────────── */
async function getAllContent(req, res, next) {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const filter = { userId: req.user.id };
    if (status) filter.status = status;

    const [items, total] = await Promise.all([
      Content.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit))
        .select('-__v'),
      Content.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      content: items,
      pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
   POST /api/content
   Create a new content piece
───────────────────────────────────────────────────────────────────────────── */
async function createContent(req, res, next) {
  try {
    const { title, inputType, rawContent, sourceUrl, brandProfileId } = req.body;

    if (!rawContent?.trim()) {
      return sendBadRequest(res, 'Content body is required');
    }
    if (!['text', 'url', 'transcript'].includes(inputType)) {
      return sendBadRequest(res, 'Invalid input type. Must be: text, url, or transcript');
    }

    const content = await Content.create({
      userId:         req.user.id,
      title:          title?.trim() || 'Untitled Content',
      inputType,
      rawContent:     rawContent.trim(),
      sourceUrl:      sourceUrl || null,
      brandProfileId: brandProfileId || null,
    });

    return sendCreated(res, { content });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return sendBadRequest(res, Object.values(err.errors)[0].message);
    }
    next(err);
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
   GET /api/content/:id
───────────────────────────────────────────────────────────────────────────── */
async function getContentById(req, res, next) {
  try {
    const content = await Content.findOne({ _id: req.params.id, userId: req.user.id });
    if (!content) return sendNotFound(res, 'Content not found');
    return sendSuccess(res, { content });
  } catch (err) {
    next(err);
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
   PATCH /api/content/:id
───────────────────────────────────────────────────────────────────────────── */
async function updateContent(req, res, next) {
  try {
    const { title, brandProfileId } = req.body;
    const content = await Content.findOne({ _id: req.params.id, userId: req.user.id });
    if (!content) return sendNotFound(res, 'Content not found');

    if (title !== undefined)          content.title          = title.trim();
    if (brandProfileId !== undefined) content.brandProfileId = brandProfileId || null;

    await content.save();
    return sendSuccess(res, { content });
  } catch (err) {
    next(err);
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
   DELETE /api/content/:id
───────────────────────────────────────────────────────────────────────────── */
async function deleteContent(req, res, next) {
  try {
    const content = await Content.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!content) return sendNotFound(res, 'Content not found');
    return sendSuccess(res, { message: 'Content deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAllContent, createContent, getContentById, updateContent, deleteContent };
