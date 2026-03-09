// models/Capsule.js — Mongoose schema for a time-capsule document.
// The plaintext message is NEVER stored; only the AES-256-GCM ciphertext.

const mongoose = require('mongoose');

const capsuleSchema = new mongoose.Schema({
  // Optional human-readable title
  title: {
    type: String,
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters'],
    default: 'Untitled Capsule',
  },

  // AES-256-GCM encrypted message payload.
  // Splitting into sub-fields makes the decryption intent obvious and
  // avoids hand-rolling a Base64-concatenated blob.
  encryptedMessage: {
    iv: {
      type: String,
      required: [true, 'Encryption IV is required'],
    },
    encrypted: {
      type: String,
      required: [true, 'Encrypted payload is required'],
    },
    authTag: {
      type: String,
      required: [true, 'GCM auth tag is required'],
    },
  },

  // Optional author name; falls back to 'Anonymous'
  author: {
    type: String,
    trim: true,
    maxlength: [50, 'Author name cannot exceed 50 characters'],
    default: 'Anonymous',
  },

  // The moment the capsule becomes readable
  unlockDate: {
    type: Date,
    required: [true, 'Unlock date is required'],
    validate: {
      // Only validated on creation; the model has no update endpoint
      validator(date) {
        return date > new Date();
      },
      message: 'Unlock date must be in the future',
    },
  },

  // Media and document attachments uploaded at creation time
  attachments: [
    {
      originalName: { type: String, required: true },
      filename:     { type: String, required: true }, // randomized on-disk name
      mimetype:     { type: String, required: true },
      size:         { type: Number, required: true }, // bytes
      uploadedAt:   { type: Date,   default: Date.now },
    },
  ],

  // Immutable creation timestamp
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true,
  },
});

// Virtual convenience getter — avoids duplicating the comparison everywhere
capsuleSchema.virtual('isUnlocked').get(function () {
  return new Date() >= this.unlockDate;
});

// Include virtuals in JSON serialization
capsuleSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Capsule', capsuleSchema);
