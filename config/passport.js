import { Strategy as LocalStrategy } from 'passport-local';
import bcrypt from 'bcrypt';
import User from '../models/User.js';

/**
 * Configures Passport.js with a local (email + password) strategy.
 * User lookup and password comparison both go through the Mongoose User model,
 * so schema-level validation and field selection apply automatically.
 *
 * @param {import('passport').PassportStatic} passport
 */
export const configurePassport = (passport) => {
  // ── Strategy: verify email + hashed password ─────────────────────────────
  passport.use(
    new LocalStrategy({ usernameField: 'email' }, async (email, password, done) => {
      try {
        // findOne goes through Mongoose — query is cast and validated
        const user = await User.findOne({ email: email.toLowerCase() });

        if (!user) {
          return done(null, false, { message: 'No account found with that email.' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
          return done(null, false, { message: 'Incorrect password.' });
        }

        return done(null, user);
      } catch (err) {
        return done(err);
      }
    })
  );

  // ── Serialize: store only the user _id in the session ────────────────────
  passport.serializeUser((user, done) => done(null, user.id));

  // ── Deserialize: restore full user object on each request ─────────────────
  // -password excludes the hash from the session-restored document
  passport.deserializeUser(async (id, done) => {
    try {
      const user = await User.findById(id).select('-password');
      done(null, user);
    } catch (err) {
      done(err);
    }
  });
};
