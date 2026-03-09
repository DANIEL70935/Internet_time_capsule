// controllers/capsuleController.js — Business logic for capsule endpoints.
//
// Security guarantees:
//   1. The plaintext message is encrypted BEFORE storage and is never written to DB.
//   2. The decrypted message is returned ONLY after the server has confirmed
//      that `new Date() >= capsule.unlockDate`.  Client-side time cannot be
//      spoofed to bypass this check.
//   3. There are no UPDATE or DELETE endpoints, making capsules immutable.

const { validationResult } = require('express-validator');
const Capsule = require('../models/Capsule');
const { encrypt, decrypt } = require('../utils/encryption');

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/capsules  —  Create a new capsule
// ─────────────────────────────────────────────────────────────────────────────
const createCapsule = async (req, res, next) => {
  try {
    // express-validator errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { title, message, author, unlockDate } = req.body;

    // Encrypt message — plaintext never touches the database
    const encryptedMessage = encrypt(message);

    // Build attachment records from any files multer placed in req.files
    const attachments = (req.files || []).map((file) => ({
      originalName: file.originalname,
      filename:     file.filename,
      mimetype:     file.mimetype,
      size:         file.size,
    }));

    const capsule = await Capsule.create({
      title: title?.trim() || 'Untitled Capsule',
      encryptedMessage,
      author: author?.trim() || 'Anonymous',
      unlockDate: new Date(unlockDate),
      attachments,
    });

    // Return metadata only — never return the encrypted payload to the client
    const frontendOrigin = process.env.FRONTEND_URL || 'http://localhost:5173';
    return res.status(201).json({
      success: true,
      data: {
        id: capsule._id,
        title: capsule.title,
        author: capsule.author,
        unlockDate: capsule.unlockDate,
        createdAt: capsule.createdAt,
        attachmentCount: capsule.attachments.length,
        // Convenience link for the frontend to display
        capsuleLink: `${frontendOrigin}/capsule/${capsule._id}`,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/capsules/:id  —  Fetch a capsule; reveal message only after unlock
// ─────────────────────────────────────────────────────────────────────────────
const getCapsule = async (req, res, next) => {
  try {
    const capsule = await Capsule.findById(req.params.id);

    if (!capsule) {
      return res.status(404).json({ success: false, error: 'Capsule not found' });
    }

    const isUnlocked = new Date() >= capsule.unlockDate;

    // Base shape — safe to return regardless of lock state
    const data = {
      id: capsule._id,
      title: capsule.title,
      author: capsule.author,
      unlockDate: capsule.unlockDate,
      createdAt: capsule.createdAt,
      isUnlocked,
      message: null,      // default — overwritten below if unlocked
      attachmentCount: capsule.attachments.length,
      attachments: [],    // populated only when unlocked (full URLs hidden until then)
    };

    if (isUnlocked) {
      try {
        data.message = decrypt(capsule.encryptedMessage);
      } catch {
        // Decryption failure (e.g. wrong key, tampered data) — do not expose details
        return res.status(500).json({ success: false, error: 'Could not decrypt capsule content' });
      }

      // Expose attachment metadata + URL only after the capsule is unlocked
      const backendOrigin =
        process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 5000}`;
      data.attachments = capsule.attachments.map((a) => ({
        originalName: a.originalName,
        mimetype:     a.mimetype,
        size:         a.size,
        url:          `${backendOrigin}/uploads/${a.filename}`,
      }));
    }

    return res.json({ success: true, data });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(404).json({ success: false, error: 'Capsule not found' });
    }
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/capsules/:id/status  —  Lightweight lock-status check (no decryption)
// ─────────────────────────────────────────────────────────────────────────────
const getCapsuleStatus = async (req, res, next) => {
  try {
    // Select only the fields needed; never fetch encryptedMessage
    const capsule = await Capsule.findById(req.params.id).select(
      'title author unlockDate createdAt'
    );

    if (!capsule) {
      return res.status(404).json({ success: false, error: 'Capsule not found' });
    }

    return res.json({
      success: true,
      data: {
        id: capsule._id,
        title: capsule.title,
        author: capsule.author,
        unlockDate: capsule.unlockDate,
        createdAt: capsule.createdAt,
        isUnlocked: new Date() >= capsule.unlockDate,
      },
    });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(404).json({ success: false, error: 'Capsule not found' });
    }
    next(err);
  }
};

module.exports = { createCapsule, getCapsule, getCapsuleStatus };
