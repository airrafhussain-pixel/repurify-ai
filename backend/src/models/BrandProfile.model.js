const mongoose = require('mongoose');

/**
 * BrandProfile — defines a user's brand voice.
 * Injected into AI prompts to ensure consistent tone across all outputs.
 * Users can have multiple profiles (e.g. personal brand vs. client brand).
 */
const brandProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Profile name is required'],
      trim: true,
      maxlength: [80, 'Profile name cannot exceed 80 characters'],
    },
    tone: {
      type: String,
      enum: ['professional', 'casual', 'authoritative', 'friendly', 'witty', 'inspirational'],
      default: 'professional',
    },
    writingStyle: {
      type: String,
      enum: ['concise', 'detailed', 'storytelling', 'data-driven', 'conversational'],
      default: 'concise',
    },
    // Free-text keywords (e.g. "innovative", "human-first", "jargon-free")
    keywords: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 10,
        message: 'Maximum 10 keywords allowed',
      },
    },
    // Optional writing sample — the AI will mimic this voice
    writingSample: {
      type: String,
      maxlength: [2000, 'Writing sample cannot exceed 2,000 characters'],
      default: null,
    },
    // Words/phrases to avoid
    avoidWords: {
      type: [String],
      default: [],
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// ── Ensure only one default profile per user ──────────────────────────────────
brandProfileSchema.pre('save', async function (next) {
  if (this.isDefault && this.isModified('isDefault')) {
    await this.constructor.updateMany(
      { userId: this.userId, _id: { $ne: this._id } },
      { isDefault: false }
    );
  }
  next();
});

module.exports = mongoose.model('BrandProfile', brandProfileSchema);
