import mongoose from 'mongoose';

/**
 * Establishes a Mongoose connection to MongoDB Atlas.
 *
 * Mongoose wraps the raw MongoDB Node.js driver with:
 *  - Schema / model layer   → enforces structure & validation before any query
 *  - Middleware (hooks)     → pre/post save, find, delete, etc.
 *  - Query builder API      → chainable, readable query construction
 *  - Automatic casting      → string "42" → Number 42, string dates → Date, …
 *
 * Exits the process on failure so the issue is surfaced immediately rather
 * than silently swallowed at runtime.
 */
export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`✅ MongoDB Atlas connected via Mongoose: ${conn.connection.host}`);
  } catch (err) {
    console.error('❌ Mongoose connection error:', err.message);
    process.exit(1);
  }
};
