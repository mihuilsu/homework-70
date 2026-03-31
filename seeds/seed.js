/**
 * Seed script — populates the "items" collection with sample data.
 *
 * Usage:
 *   npm run seed
 *   # or directly:
 *   node seeds/seed.js
 */

import 'dotenv/config';
import mongoose from 'mongoose';
import Item from '../models/Item.js';

const sampleItems = [
  {
    title: 'Introduction to Mongoose ODM',
    description:
      'Mongoose provides a schema-based solution for modeling MongoDB data in Node.js. ' +
      'It adds validation, middleware hooks, virtuals, and a powerful query builder on top of the raw driver.',
    category: 'Database',
    author: 'mihuilsu',
    tags: ['mongoose', 'mongodb', 'odm'],
  },
  {
    title: 'Schema Validation in Mongoose',
    description:
      'Mongoose schemas enforce structure at the application layer before writes reach MongoDB. ' +
      'Required fields, type casting, enum constraints, and custom validators are all supported.',
    category: 'Database',
    author: 'mihuilsu',
    tags: ['validation', 'schema', 'mongoose'],
  },
  {
    title: 'Mongoose Middleware (Hooks)',
    description:
      'Pre and post hooks let you run async logic before or after save, find, delete, and other operations. ' +
      'Common uses include hashing passwords, auditing, and cascading deletes.',
    category: 'Database',
    author: 'mihuilsu',
    tags: ['hooks', 'middleware', 'mongoose'],
  },
  {
    title: 'Virtuals and Instance Methods',
    description:
      'Virtuals are computed properties that are never persisted to MongoDB. ' +
      'Instance methods add reusable behaviour directly to individual documents.',
    category: 'Database',
    author: 'mihuilsu',
    tags: ['virtual', 'methods', 'schema'],
  },
  {
    title: 'Static Model Methods',
    description:
      'Static methods are attached to the Model class itself rather than an instance. ' +
      'They are ideal for reusable query helpers like findByCategory().',
    category: 'Database',
    author: 'mihuilsu',
    tags: ['statics', 'query', 'mongoose'],
  },
  {
    title: 'Express.js MVC Architecture',
    description:
      'Splitting an Express application into Models, Views, and Controllers keeps code ' +
      'organised and each concern isolated. Mongoose models serve as the M layer.',
    category: 'Backend',
    author: 'mihuilsu',
    tags: ['express', 'mvc', 'architecture'],
  },
  {
    title: 'MongoDB Atlas Setup',
    description:
      "Atlas is MongoDB's fully managed cloud database. It offers automated backups, " +
      'scaling, and a visual UI for browsing and querying collections.',
    category: 'DevOps',
    author: 'mihuilsu',
    tags: ['atlas', 'cloud', 'mongodb'],
  },
  {
    title: 'Passport.js Local Strategy',
    description:
      'The local strategy authenticates users with a username (email) and password. ' +
      'Combined with bcrypt and Mongoose, it provides a secure auth flow.',
    category: 'Security',
    author: 'mihuilsu',
    tags: ['passport', 'auth', 'security'],
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB Atlas');

    await Item.deleteMany({});
    console.log('🗑️  Cleared existing items');

    const inserted = await Item.insertMany(sampleItems);
    console.log(`🌱 Seeded ${inserted.length} items`);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected');
    process.exit(0);
  }
};

seed();