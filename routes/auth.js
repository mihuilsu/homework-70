import express from 'express';
import passport from 'passport';
import User from '../models/User.js';

const router = express.Router();

// ── GET / — Landing page ──────────────────────────────────────────────────────
router.get('/', (req, res) => res.render('index'));

// ── GET /register ─────────────────────────────────────────────────────────────
router.get('/register', (req, res) => {
  if (req.isAuthenticated()) return res.redirect('/data');
  res.render('register', { error: null });
});

// ── POST /register — Create a new User document via Mongoose ──────────────────
// Mongoose validates the schema (required, email format, minlength) and the
// pre-save hook hashes the password before the document reaches MongoDB.
router.post('/register', async (req, res, next) => {
  const { name, email, password } = req.body;
  try {
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.render('register', { error: 'An account with this email already exists.' });
    }

    const user = await User.create({ name, email, password });

    req.login(user, (err) => {
      if (err) return next(err);
      res.redirect('/data');
    });
  } catch (err) {
    // Mongoose ValidationError → surface to the form
    if (err.name === 'ValidationError') {
      return res.render('register', { error: Object.values(err.errors)[0].message });
    }
    next(err);
  }
});

// ── GET /login ────────────────────────────────────────────────────────────────
router.get('/login', (req, res) => {
  if (req.isAuthenticated()) return res.redirect('/data');
  res.render('login', { error: null });
});

// ── POST /login ───────────────────────────────────────────────────────────────
router.post('/login', (req, res, next) => {
  passport.authenticate('local', (err, user, info) => {
    if (err) return next(err);
    if (!user) return res.render('login', { error: info.message });

    req.login(user, (err) => {
      if (err) return next(err);
      res.redirect('/data');
    });
  })(req, res, next);
});

// ── GET /logout ───────────────────────────────────────────────────────────────
router.get('/logout', (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    res.redirect('/login');
  });
});

export default router;
