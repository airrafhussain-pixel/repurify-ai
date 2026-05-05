const mongoose = require('mongoose');

/**
 * Output — one generated piece of repurposed content.
 * Each repurpose job can produce multiple Output documents (one per platform/format).
 */
const outputSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    contentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Content',
      required: true,
      index: true,
    },
    platform: {
      type: String,
      // Text-based platforms only — video removed per product decision
      enum: ['linkedin', 'twitter_thread', 'newsletter', 'blog_summary', 'hook'],
      required: true,
    },
    generatedText: {
      type: String,
      required: true,
    },
    // Scoring metadata added by the content scoring service
    score: {
      readability: { type: Number, min: 0, max: 100, default: null },
      engagement: { type: Number, min: 0, max: 100, default: null },
      overall: { type: Number, min: 0, max: 100, default: null },
    },
    // For Twitter threads, store tweets as array; for other formats, array has one item
    structuredData: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    isFavorited: {
      type: Boolean,
      default: false,
    },
    scheduledAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Output', outputSchema);
