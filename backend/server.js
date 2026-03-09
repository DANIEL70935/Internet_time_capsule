// server.js — Express application entry point
// Wires together middleware, routes, and starts the HTTP server.

const express = require('express');
const cors    = require('cors');
const helmet  = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv  = require('dotenv');
const path    = require('path');

const connectDB = require('./config/database');
const capsuleRoutes = require('./routes/capsules');
const errorHandler = require('./middleware/errorHandler');

// Load .env variables before anything else
dotenv.config();

// Connect to MongoDB; exits process on failure
connectDB();

const app = express();

// ── Security headers (XSS, clickjacking, MIME-sniffing, etc.) ──────────────
app.use(helmet());

// ── Rate limiting — protect against brute force / DoS ─────────────────────
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15-minute window
  max: 100,                  // max 100 requests per window per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many requests – please try again later.' },
});
app.use('/api', limiter);

// ── CORS — only allow requests from the configured frontend origin ──────────
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
  })
);

// ── Body parsing ────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: false }));

// ── Routes ──────────────────────────────────────────────────────────────────

// Static files for uploads — served cross-origin so the React frontend can
// embed images/videos using the absolute URLs returned by the API.
// Cross-Origin-Resource-Policy overrides helmet’s ‘same-origin’ default so
// <img> / <video> elements on the separate Vite origin can load the files.
app.use(
  '/uploads',
  (_req, res, next) => {
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    next();
  },
  express.static(path.join(__dirname, 'uploads'))
);
app.use('/api/capsules', capsuleRoutes);

// ── Health check ────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'OK', message: 'Internet Time Capsule API is running' });
});

// ── 404 handler ─────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

// ── Global error handler ────────────────────────────────────────────────────
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
});

module.exports = app;
