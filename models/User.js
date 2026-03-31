import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const SALT_ROUNDS = 10;

/**
 * User schema — defines the shape, constraints, and behaviour of a user
 * document stored in the "users" collection.
 *
 * Mongoose advantages demonstrated here:
 *  - Field-level type enforcement  (String, required, trim, unique, match)
 *  - Automatic lowercase transform for email
 *  - Pre-save middleware for transparent password hashing
 *  - Timestamp management via `{ timestamps: true }`
 */
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [50, 'Name must be 50 characters or less'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,        // creates a unique index in MongoDB
      lowercase: true,     // auto-transform before save
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
  },
  { timestamps: true }  // adds createdAt / updatedAt automatically
);

// ── Pre-save hook: hash the password only when it has been modified ──────────
// This is a key Mongoose feature — middleware that runs transparently before
// any .save() call, keeping hashing logic in one place (the model).
userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
  next();
});

export default mongoose.model('User', userSchema);
