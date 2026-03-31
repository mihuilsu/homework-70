import express from 'express';
import { isAuthenticated } from '../middleware/isAuthenticated.js';
import Item from '../models/Item.js';

const router = express.Router();

// ── READ ALL: GET /data ───────────────────────────────────────────────────────
// Demonstrates Mongoose query builder:
//   Item.find(filter, projection).sort().lean()
//
// .lean() returns plain JS objects instead of full Mongoose Documents —
// faster when you only need to read/display data and won't call .save().
//
// Optional query params:
//   ?category=Backend     → filter by category
//   ?fields=title,author  → field projection
//   ?q=node               → $text search across title + description
router.get('/data', isAuthenticated, async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.category) filter.category = req.query.category;

    // $text search requires the compound text index defined in the schema
    if (req.query.q) filter.$text = { $search: req.query.q };

    // Build a Mongoose projection object from comma-separated ?fields= param
    let projection = {};
    if (req.query.fields) {
      req.query.fields.split(',').forEach((f) => (projection[f.trim()] = 1));
    }

    const items = await Item.find(filter, projection)
      .sort({ createdAt: -1 })
      .lean();                        // plain JS objects — no Document overhead

    // Collect distinct categories for the filter dropdown
    const categories = await Item.distinct('category');

    res.render('data', { items, query: req.query, categories });
  } catch (err) {
    next(err);
  }
});

// ── READ ONE: GET /data/:id ───────────────────────────────────────────────────
// findById is a Mongoose shorthand for findOne({ _id: id }).
// Mongoose auto-casts the string id to ObjectId before querying.
router.get('/data/:id', isAuthenticated, async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).render('error', { message: 'Item not found', status: 404 });
    }
    res.render('item', { item });
  } catch (err) {
    next(err);
  }
});

// ── CREATE FORM: GET /items/new ───────────────────────────────────────────────
router.get('/items/new', isAuthenticated, (req, res) => {
  res.render('items/new', { error: null });
});

// ── CREATE ONE: POST /items ───────────────────────────────────────────────────
// Item.create() is equivalent to new Item(data).save().
// Mongoose validates the schema synchronously before any DB call.
router.post('/items', isAuthenticated, async (req, res, next) => {
  try {
    const { title, description, category, author, tags } = req.body;

    const tagList = tags
      ? tags.split(',').map((t) => t.trim()).filter(Boolean)
      : [];

    await Item.create({ title, description, category, author, tags: tagList });
    res.redirect('/data');
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.render('items/new', { error: Object.values(err.errors)[0].message });
    }
    next(err);
  }
});

// ── BULK INSERT FORM: GET /items/bulk ─────────────────────────────────────────
router.get('/items/bulk', isAuthenticated, (req, res) => {
  res.render('items/bulk', { error: null, result: null });
});

// ── BULK INSERT: POST /items/bulk ─────────────────────────────────────────────
// insertMany bypasses individual Document middleware (hooks) for performance
// but still runs schema-level validation when { runValidators: true } is set.
router.post('/items/bulk', isAuthenticated, async (req, res, next) => {
  try {
    const docs = JSON.parse(req.body.json);
    if (!Array.isArray(docs)) throw new Error('Input must be a JSON array.');

    const result = await Item.insertMany(docs, { ordered: false });
    res.render('items/bulk', {
      error: null,
      result: `Successfully inserted ${result.length} document(s).`,
    });
  } catch (err) {
    res.render('items/bulk', { error: err.message, result: null });
  }
});

// ── EDIT FORM: GET /items/:id/edit ────────────────────────────────────────────
router.get('/items/:id/edit', isAuthenticated, async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).render('error', { message: 'Item not found', status: 404 });
    }
    res.render('items/edit', { item, error: null });
  } catch (err) {
    next(err);
  }
});

// ── UPDATE ONE: POST /items/:id ───────────────────────────────────────────────
// updateOne with $set — only the supplied fields are updated; others untouched.
// { runValidators: true } makes Mongoose re-run schema validators on the update.
router.post('/items/:id', isAuthenticated, async (req, res, next) => {
  try {
    const { title, description, category, author, tags } = req.body;

    const tagList = tags
      ? tags.split(',').map((t) => t.trim()).filter(Boolean)
      : [];

    await Item.updateOne(
      { _id: req.params.id },
      { $set: { title, description, category, author, tags: tagList } },
      { runValidators: true }
    );
    res.redirect('/data');
  } catch (err) {
    if (err.name === 'ValidationError') {
      const item = await Item.findById(req.params.id).catch(() => null);
      return res.render('items/edit', { item, error: Object.values(err.errors)[0].message });
    }
    next(err);
  }
});

// ── REPLACE ONE: POST /items/:id/replace ─────────────────────────────────────
// replaceOne swaps the entire document (except _id).
// Note: unlike updateOne/$set, any fields not included in the body are removed.
router.post('/items/:id/replace', isAuthenticated, async (req, res, next) => {
  try {
    const { title, description, category, author } = req.body;
    await Item.replaceOne({ _id: req.params.id }, { title, description, category, author });
    res.redirect('/data');
  } catch (err) {
    next(err);
  }
});

// ── UPDATE MANY: POST /items/update-many ─────────────────────────────────────
// updateMany — same filter/update pattern as updateOne but targets all matches.
router.post('/items/update-many', isAuthenticated, async (req, res, next) => {
  try {
    const { category, newCategory } = req.body;
    const result = await Item.updateMany(
      { category },
      { $set: { category: newCategory } },
      { runValidators: true }
    );
    res.redirect(`/data?info=Updated+${result.modifiedCount}+documents`);
  } catch (err) {
    next(err);
  }
});

// ── DELETE ONE: POST /items/:id/delete ───────────────────────────────────────
router.post('/items/:id/delete', isAuthenticated, async (req, res, next) => {
  try {
    await Item.deleteOne({ _id: req.params.id });
    res.redirect('/data');
  } catch (err) {
    next(err);
  }
});

// ── DELETE MANY: POST /items/delete-many ──────────────────────────────────────
router.post('/items/delete-many', isAuthenticated, async (req, res, next) => {
  try {
    const { category } = req.body;
    const result = await Item.deleteMany({ category });
    res.redirect(`/data?info=Deleted+${result.deletedCount}+documents`);
  } catch (err) {
    next(err);
  }
});

// ── TOGGLE PUBLISHED: POST /items/:id/toggle ─────────────────────────────────
// Demonstrates an instance method defined on the Mongoose schema
router.post('/items/:id/toggle', isAuthenticated, async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).render('error', { message: 'Item not found', status: 404 });

    await item.togglePublished();   // custom instance method from schema
    res.redirect('/data');
  } catch (err) {
    next(err);
  }
});

// ── CATEGORY FILTER (static method demo): GET /category/:name ────────────────
// Uses the custom static method Item.findByCategory() defined on the schema
router.get('/category/:name', isAuthenticated, async (req, res, next) => {
  try {
    const items = await Item.findByCategory(req.params.name);
    const categories = await Item.distinct('category');
    res.render('data', {
      items,
      query: { category: req.params.name },
      categories,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
