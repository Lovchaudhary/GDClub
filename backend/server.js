require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');
const connectDB = require('./config/db');

const app = express();

// Connect to MongoDB (retries in background — never crashes the server)
connectDB();

// Middleware
app.use(cors({ origin: process.env.CLIENT_ORIGIN || true, credentials: true }));
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check (works even while the DB is down)
app.get('/api/health', (req, res) => {
  const dbState = ['disconnected', 'connected', 'connecting', 'disconnecting'][mongoose.connection.readyState] || 'unknown';
  res.json({ status: 'ok', message: 'GSAC API is running', database: dbState });
});

// Guard: every other /api route requires a live DB connection
app.use('/api', (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      message: 'Database not connected yet. Please try again in a moment.',
      hint: 'Check backend console — MONGODB_URI may be wrong or Atlas Network Access may be blocking this IP.',
    });
  }
  next();
});

// Reject malformed ObjectIds early with a clean 400 instead of a 500 CastError
app.use('/api/:resource/:maybeId', (req, res, next) => {
  const seg = req.params.maybeId;
  if (/^[0-9a-fA-F]+$/.test(seg) && seg.length >= 12 && seg.length !== 24) {
    return res.status(400).json({ message: 'Invalid id format.' });
  }
  next();
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/members', require('./routes/members'));
app.use('/api/events', require('./routes/events'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/discussions', require('./routes/discussions'));
app.use('/api/blog', require('./routes/blog'));

// 404 for unknown API routes
app.use('/api', (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Central error handler
app.use((err, req, res, next) => {
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid id format.' });
  }
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: 'Validation failed.', details: err.message });
  }
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!', error: err.message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 GSAC Server running on http://localhost:${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/api/health`);
});
