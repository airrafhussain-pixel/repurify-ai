const mongoose = require('mongoose');

/**
 * Content — stores the original text that users want to repurpose.
 * Input types: 'text' (direct paste), 'url' (scraped article), 'transcript' (podcast/interview text)
 * Video clips removed per product decision — text-based only.
 */
const contentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
      default: 'Untitled Content',
    },
    inputType: {
      type: String,
      enum: ['text', 'url', 'transcript'],
      required: true,
    },
    rawContent: {
      type: String,
      required: [true, 'Content body is required'],
      maxlength: [50000, 'Content cannot exceed 50,000 characters'],
    },
    sourceUrl: {
      type: String,
      trim: true,
      default: null,
    },
    wordCount: {
      type: Number,
      default: 0,
    },
    brandProfileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'BrandProfile',
      default: null,
    },
    status: {
      type: String,
      enum: ['draft', 'processing', 'done', 'failed'],
      default: 'draft',
    },
  },
  {
    timestamps: true,
  }
);

// ── Auto-calculate word count before save ──────────────────────────────────────
contentSchema.pre('save', function (next) {
  if (this.isModified('rawContent')) {
    this.wordCount = this.rawContent.trim().split(/\s+/).length;
  }
  next();
});

module.exports = mongoose.model('Content', contentSchema);
