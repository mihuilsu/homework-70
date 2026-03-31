# homework-70

<div align="center">

<img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" />
<img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" />
<img src="https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white" />
<img src="https://img.shields.io/badge/Mongoose-880000?style=for-the-badge&logo=mongoose&logoColor=white" />
<img src="https://img.shields.io/badge/Passport.js-34E27A?style=for-the-badge&logo=passport&logoColor=white" />
<img src="https://img.shields.io/badge/EJS-B4CA65?style=for-the-badge&logo=ejs&logoColor=black" />

<br /><br />

<img src="https://img.shields.io/badge/version-1.0.0-blue?style=flat-square" />
<img src="https://img.shields.io/badge/license-MIT-green?style=flat-square" />
<img src="https://img.shields.io/badge/author-mihuilsu-orange?style=flat-square" />
<img src="https://img.shields.io/badge/ODM-Mongoose-880000?style=flat-square" />
<img src="https://img.shields.io/badge/validation-schema--driven-brightgreen?style=flat-square" />

<br /><br />

> **Express + Mongoose ODM refactor — schema-driven MongoDB Atlas integration with validation, hooks, virtuals, static & instance methods.**

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [What Changed from the Raw Driver](#-what-changed-from-the-raw-driver)
- [Mongoose Features Demonstrated](#-mongoose-features-demonstrated)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [Project Structure](#-project-structure)
- [Models](#-models)
  - [User Model](#user-model)
  - [Item Model](#item-model)
- [Routes & API](#-routes--api)
- [Testing Guide](#-testing-guide)
- [Author](#-author)

---

## 🌐 Overview

**homework-70** refactors a previous Express + MongoDB Atlas project from the **raw MongoDB Node.js driver** to **Mongoose ODM**. The goal is to demonstrate how adding a schema layer improves code quality, enforces data integrity, and keeps business logic close to the data model.

Key improvements over the raw driver approach:

| Concern | Raw Driver | Mongoose |
|---|---|---|
| Data structure | No enforcement | Schema with types & validators |
| Pre-write logic | Manual checks | `pre('save')` hooks |
| Password hashing | Scattered in routes | Centralized in `User` model hook |
| Reusable queries | Copy-paste | Static & instance methods |
| Computed fields | Manual in views | Virtuals on schema |
| Type casting | Manual | Automatic (string → ObjectId, etc.) |
| Validation errors | Manual checks | Structured `ValidationError` objects |

---

## 🔄 What Changed from the Raw Driver

### Before (raw `mongodb` driver)
```js
const { MongoClient } = require('mongodb');
const client = new MongoClient(uri);
const db = client.db('mydb');

// No schema — any shape accepted
await db.collection('items').insertOne({ title: req.body.title });

// Manual password hashing in the route
const hash = await bcrypt.hash(req.body.password, 10);
await db.collection('users').insertOne({ email, password: hash });
```

### After (Mongoose ODM)
```js
import mongoose from 'mongoose';
await mongoose.connect(process.env.MONGODB_URI);   // one-liner connection

// Schema enforces shape, types, and limits
const item = await Item.create({ title: req.body.title });  // validated automatically

// Password hashing lives in the model's pre-save hook
const user = await User.create({ email, password });  // hash runs transparently
```

---

## 🍃 Mongoose Features Demonstrated

### 1 — Schema Validation

Every field in `Item` and `User` has declared types, constraints, and error messages:

```js
title: {
  type: String,
  required: [true, 'Title is required'],
  trim: true,
  maxlength: [120, 'Title must be 120 characters or less'],
}
```

Mongoose throws a structured `ValidationError` before any write reaches MongoDB.

---

### 2 — Pre-save Middleware Hook

`User.js` hashes passwords transparently using a `pre('save')` hook:

```js
userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
  next();
});
```

Routes simply call `User.create({ email, password })` — hashing is automatic.

---

### 3 — Indexes

Indexes are declared inline on the schema and synced by Mongoose at startup:

```js
category: { type: String, index: true },     // single-field index
author:   { type: String, index: true },

// Compound text index for full-text search
itemSchema.index({ title: 'text', description: 'text' });
```

The text index powers the `?q=` search on `GET /data`.

---

### 4 — Virtual Properties

Virtuals are computed on the fly and never stored in MongoDB:

```js
itemSchema.virtual('excerpt').get(function () {
  return this.description.length > 120
    ? `${this.description.slice(0, 120)}…`
    : this.description;
});
```

Used on the item detail page to display a truncated preview.

---

### 5 — Static Model Methods

Reusable query helpers on the Model class:

```js
itemSchema.statics.findByCategory = function (category) {
  return this.find({ category }).sort({ createdAt: -1 });
};

// Usage in a route:
const items = await Item.findByCategory('Backend');
```

Powers the `GET /category/:name` route.

---

### 6 — Instance Methods

Behaviour attached to individual document instances:

```js
itemSchema.methods.togglePublished = function () {
  this.isPublished = !this.isPublished;
  return this.save();
};

// Usage in a route:
const item = await Item.findById(id);
await item.togglePublished();
```

Powers the 👁 / 🙈 toggle on each item card and the detail page.

---

### 7 — Query Builder Optimisations

```js
// .lean() returns plain JS objects instead of Mongoose Documents
// → faster when you only need to read/display data
const items = await Item.find(filter, projection)
  .sort({ createdAt: -1 })
  .lean();

// .distinct() runs a distinct aggregation directly on the DB
const categories = await Item.distinct('category');

// findById auto-casts string → ObjectId
const item = await Item.findById(req.params.id);

// runValidators re-runs schema validators on update operations
await Item.updateOne({ _id }, { $set: data }, { runValidators: true });
```

---

## 🛠 Tech Stack

| Technology | Purpose |
|---|---|
| ![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white) | Runtime environment |
| ![Express.js](https://img.shields.io/badge/Express.js-000000?style=flat-square&logo=express&logoColor=white) | Web framework |
| ![MongoDB Atlas](https://img.shields.io/badge/MongoDB_Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white) | Cloud database |
| ![Mongoose](https://img.shields.io/badge/Mongoose-880000?style=flat-square&logo=mongoose&logoColor=white) | ODM — schemas, hooks, virtuals, methods |
| ![Passport](https://img.shields.io/badge/Passport.js-34E27A?style=flat-square&logo=passport&logoColor=white) | Session authentication (local strategy) |
| ![EJS](https://img.shields.io/badge/EJS-B4CA65?style=flat-square&logo=ejs&logoColor=black) | Server-side templating |
| ![bcrypt](https://img.shields.io/badge/bcrypt-grey?style=flat-square) | Password hashing (via pre-save hook) |
| ![connect-mongo](https://img.shields.io/badge/connect--mongo-grey?style=flat-square) | Session store in MongoDB Atlas |

---

## 🚀 Getting Started

### Prerequisites

- Node.js ≥ 18
- A [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster (free tier works fine)

### Installation

```bash
git clone https://github.com/mihuilsu/homework-70.git
cd homework-70
npm install
```

### Environment Variables

Copy the example file and fill in your credentials:

```bash
cp .env.example .env
```

```env
PORT=3000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/homework70?retryWrites=true&w=majority
SESSION_SECRET=your_long_random_secret_here
```

> **Tip:** Generate a strong secret with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

### Seed the Database

```bash
npm run seed
```

This clears the `items` collection and inserts 8 sample documents that demonstrate the schema features.

### Run the Server

```bash
# Development (auto-restart on change)
npm run dev

# Production
npm start
```

Open [http://localhost:3000](http://localhost:3000) and register an account to begin.

---

## 📁 Project Structure

```
homework-70/
├── config/
│   ├── db.js              # Mongoose connection setup
│   └── passport.js        # Local auth strategy
├── middleware/
│   └── isAuthenticated.js # Session guard middleware
├── models/
│   ├── User.js            # Schema: required, unique, pre-save hook, role enum
│   └── Item.js            # Schema: indexes, text index, virtual, statics, methods
├── routes/
│   ├── auth.js            # Register / Login / Logout
│   └── data.js            # Full CRUD + toggle + category filter
├── seeds/
│   └── seed.js            # Populates the items collection
├── views/
│   ├── partials/
│   │   ├── header.ejs
│   │   └── footer.ejs
│   ├── items/
│   │   ├── new.ejs
│   │   ├── edit.ejs
│   │   └── bulk.ejs
│   ├── data.ejs
│   ├── item.ejs
│   ├── index.ejs
│   ├── login.ejs
│   ├── register.ejs
│   └── error.ejs
├── public/
│   ├── css/style.css
│   └── favicon.svg
├── app.js                 # Entry point
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

---

## 📐 Models

### User Model

```
Field      Type     Constraints
─────────────────────────────────────────────────────
name       String   required, trim, maxlength 50
email      String   required, unique, lowercase, email format
password   String   required, minlength 6  →  hashed by pre-save hook
role       String   enum ['user', 'admin'], default 'user'
createdAt  Date     auto (timestamps: true)
updatedAt  Date     auto (timestamps: true)
```

### Item Model

```
Field        Type      Constraints / Notes
────────────────────────────────────────────────────────────────────
title        String    required, trim, maxlength 120
description  String    trim, maxlength 1000, default ''
category     String    trim, default 'General', indexed
author       String    trim, default 'Anonymous', indexed
tags         [String]  array, default []
isPublished  Boolean   default true
createdAt    Date      auto
updatedAt    Date      auto

Indexes
───────
category            single-field (speeds up category filters)
author              single-field
title + description compound text (powers ?q= full-text search)

Virtuals
────────
excerpt             first 120 chars of description + '…'

Statics
───────
findByCategory(cat) → find({ category }).sort({ createdAt: -1 })

Instance methods
────────────────
togglePublished()   → flips isPublished and calls .save()
```

---

## 🔌 Routes & API

### Auth

| Method | Route | Description |
|---|---|---|
| `GET`  | `/`         | Landing page |
| `GET`  | `/register` | Registration form |
| `POST` | `/register` | Create user (Mongoose validates + pre-save hashes) |
| `GET`  | `/login`    | Login form |
| `POST` | `/login`    | Authenticate via Passport local strategy |
| `GET`  | `/logout`   | Destroy session |

### Data (all routes require authentication)

| Method | Route | Mongoose Operation | Notes |
|---|---|---|---|
| `GET`  | `/data`                  | `find().sort().lean()` | `?q=` text search, `?category=` filter, `?fields=` projection |
| `GET`  | `/data/:id`              | `findById(id)` | Auto-casts string → ObjectId |
| `GET`  | `/category/:name`        | `Item.findByCategory()` | Uses schema static method |
| `GET`  | `/items/new`             | — | Render create form |
| `POST` | `/items`                 | `Item.create()` | Schema validated |
| `GET`  | `/items/bulk`            | — | Render bulk form |
| `POST` | `/items/bulk`            | `insertMany()` | `ordered: false` |
| `GET`  | `/items/:id/edit`        | `findById(id)` | Render edit form |
| `POST` | `/items/:id`             | `updateOne + $set` | `runValidators: true` |
| `POST` | `/items/:id/replace`     | `replaceOne()` | Full document swap |
| `POST` | `/items/update-many`     | `updateMany()` | By category |
| `POST` | `/items/:id/delete`      | `deleteOne()` | — |
| `POST` | `/items/delete-many`     | `deleteMany()` | By category |
| `POST` | `/items/:id/toggle`      | `item.togglePublished()` | Uses instance method |

---

## 🧪 Testing Guide

1. `npm run seed` — populate the database
2. Open `http://localhost:3000/register` — create an account
3. Browse `/data` — all items listed with category filter and text search
4. Try `?q=validation` in the search bar — full-text search via the text index
5. Click **+ Add Item** — submit with an empty title to see Mongoose `ValidationError`
6. Click the 👁 icon on any card — observe `togglePublished()` in action
7. Open any item → scroll to **replaceOne** form — replace the document entirely
8. Open **Bulk Insert** — paste a JSON array and insert multiple documents at once
9. Use **updateMany** panel — rename a whole category in one operation
10. Visit `/category/Database` — observe `Item.findByCategory()` static method

---

## 👤 Author

<div align="center">

<img src="https://img.shields.io/badge/GitHub-mihuilsu-181717?style=for-the-badge&logo=github&logoColor=white" />

**mihuilsu** — Hillel IT Fullstack Course

</div>

---

<div align="center">
<img src="https://img.shields.io/badge/Made%20with-❤️-red?style=flat-square" />
<img src="https://img.shields.io/badge/Mongoose-ODM_Refactor-880000?style=flat-square&logo=mongoose&logoColor=white" />
<img src="https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white" />
</div>
