import mongoose from 'mongoose';

/**
 * Item schema — represents a document in the "items" collection.
 *
 * This is the refactored version of what was previously handled via the raw
 * MongoDB Node.js driver. With Mongoose we gain:
 *
 *  1. Schema validation   — enforced before any write hits the database.
 *  2. Type casting        — values are coerced to the declared type automatically.
 *  3. Indexes             — declared inline; Mongoose syncs them on connection.
 *  4. Virtuals            — computed properties that never reach the database.
 *  5. Instance methods    — behaviour attached to individual documents.
 *  6. Static methods      — reusable query helpers on the Model class itself.
 */
const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [120, 'Title must be 120 characters or less'],
      // Compound text index below covers title + description for $text search
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Description must be 1 000 characters or less'],
    },
    category: {
      type: String,
      trim: true,
      default: 'General',
      index: true,          // single-field index — speeds up category filters
    },
    author: {
      type: String,
      trim: true,
      default: 'Anonymous',
      index: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,       // createdAt + updatedAt managed by Mongoose
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ── Compound text index for full-text search across title & description ───────
itemSchema.index({ title: 'text', description: 'text' });

// ── Virtual: short excerpt of the description (not stored in MongoDB) ─────────
itemSchema.virtual('excerpt').get(function () {
  if (!this.description) return '';
  return this.description.length > 120
    ? `${this.description.slice(0, 120)}…`
    : this.description;
});

// ── Static method: find all items belonging to a given category ───────────────
// Usage: await Item.findByCategory('Backend')
itemSchema.statics.findByCategory = function (category) {
  return this.find({ category }).sort({ createdAt: -1 });
};

// ── Instance method: toggle the isPublished flag and persist ──────────────────
// Usage: await item.togglePublished()
itemSchema.methods.togglePublished = function () {
  this.isPublished = !this.isPublished;
  return this.save();
};

export default mongoose.model('Item', itemSchema);
