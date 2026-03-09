// routes/capsules.js — Route definitions for the /api/capsules resource.
// Uses express-validator for input sanitization before hitting the controller.

const express = require('express');
const { body } = require('express-validator');
const { createCapsule, getCapsule, getCapsuleStatus } = require('../controllers/capsuleController');
const { handleUpload } = require('../middleware/upload');

const router = express.Router();

// ── Validation rules for capsule creation ────────────────────────────────────
const createRules = [
  body('message')
    .trim()
    .notEmpty().withMessage('Message is required')
    .isLength({ min: 1, max: 10_000 }).withMessage('Message must be between 1 and 10,000 characters'),

  body('title')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 100 }).withMessage('Title cannot exceed 100 characters'),

  body('author')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 50 }).withMessage('Author name cannot exceed 50 characters'),

  body('unlockDate')
    .notEmpty().withMessage('Unlock date is required')
    .isISO8601().withMessage('Unlock date must be a valid ISO 8601 date')
    .custom((value) => {
      if (new Date(value) <= new Date()) {
        throw new Error('Unlock date must be in the future');
      }
      return true;
    }),
];

// ── Endpoints ─────────────────────────────────────────────────────────────────

// POST  /api/capsules        — create a capsule
// handleUpload must run first so multer parses multipart bodies before
// express-validator reads req.body fields.
router.post('/', handleUpload, createRules, createCapsule);

// GET   /api/capsules/:id/status — lightweight lock-status (no decryption)
// NOTE: This route must be declared BEFORE  /:id  to avoid 'status' being
//       matched as an ObjectId.
router.get('/:id/status', getCapsuleStatus);

// GET   /api/capsules/:id    — full capsule data; message returned only after unlock
router.get('/:id', getCapsule);

module.exports = router;
