// middleware/errorHandler.js — Global Express error-handling middleware.
// Must be registered LAST (after all routes) with four parameters so Express
// recognises it as an error handler.

const errorHandler = (err, _req, res, _next) => {
  // Always log the full stack server-side for debugging
  console.error(err.stack || err.message);

  // Handle Mongoose validation errors (e.g. minlength, required)
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, error: 'Validation failed', messages });
  }

  // Mongoose duplicate-key error
  if (err.code === 11000) {
    return res.status(409).json({ success: false, error: 'Duplicate entry' });
  }

  // Never leak internal details in production
  const statusCode = err.statusCode || 500;
  const message =
    process.env.NODE_ENV === 'production' ? 'Internal Server Error' : err.message;

  res.status(statusCode).json({ success: false, error: message });
};

module.exports = errorHandler;
