// middleware/upload.js — Multer configuration for media/document attachments.
//
// Accepted formats:
//   Images    : jpg, jpeg, png
//   Videos    : mp4, mov
//   Documents : pdf, docx, txt
//
// Hard limits:
//   • 50 MB per file
//   • 5 files per request

const multer = require('multer');
const path   = require('path');
const crypto = require('crypto');
const fs     = require('fs');

const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');

// Ensure the uploads folder exists at startup
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// ── Allowed types (checked against both MIME type AND extension) ─────────────
const ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/png',
  'video/mp4',
  'video/quicktime',           // .mov
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
  'text/plain',
]);

const ALLOWED_EXT = new Set([
  '.jpg', '.jpeg', '.png',
  '.mp4', '.mov',
  '.pdf', '.docx', '.txt',
]);

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB
const MAX_FILES     = 5;

// ── Disk storage — randomized filename prevents name collisions & path traversal
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename:    (_req, file, cb) => {
    const ext    = path.extname(file.originalname).toLowerCase();
    const random = crypto.randomBytes(16).toString('hex');
    cb(null, `${Date.now()}-${random}${ext}`);
  },
});

// ── Reject any file whose MIME type or extension is not on the allow-list ────
const fileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (ALLOWED_MIME.has(file.mimetype) && ALLOWED_EXT.has(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Unsupported file type. Allowed: JPG, PNG, MP4, MOV, PDF, DOCX, TXT'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE, files: MAX_FILES },
});

// ── Route-ready middleware wrapper with structured error responses ─────────────
// Wrapping multer lets us return clean JSON 400 errors instead of crashing.
function handleUpload(req, res, next) {
  upload.array('files', MAX_FILES)(req, res, (err) => {
    if (!err) return next();

    if (err instanceof multer.MulterError) {
      const messages = {
        LIMIT_FILE_SIZE:  'File too large. Maximum size is 50 MB per file.',
        LIMIT_FILE_COUNT: `Too many files. Maximum ${MAX_FILES} files allowed.`,
        LIMIT_UNEXPECTED_FILE: 'Unexpected field name for file upload.',
      };
      return res.status(400).json({
        success: false,
        error: messages[err.code] || err.message,
      });
    }

    // fileFilter errors or other multer errors
    return res.status(400).json({ success: false, error: err.message });
  });
}

module.exports = { handleUpload };
