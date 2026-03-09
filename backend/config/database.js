// config/database.js — MongoDB connection via Mongoose
// In development, falls back to an in-memory MongoDB instance if the real
// server is unreachable, so the project runs without a local installation.

const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  // Try the configured URI first
  if (uri) {
    try {
      const conn = await mongoose.connect(uri);
      console.log(`MongoDB connected: ${conn.connection.host}`);
      return;
    } catch (err) {
      if (process.env.NODE_ENV !== 'development') {
        console.error(`MongoDB connection error: ${err.message}`);
        process.exit(1);
      }
      console.warn(`Real MongoDB unreachable (${err.message}). Falling back to in-memory server…`);
    }
  }

  // Development fallback — spin up mongodb-memory-server
  try {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const memServer = await MongoMemoryServer.create();
    const memUri = memServer.getUri();
    const conn = await mongoose.connect(memUri);
    console.log(`⚠  Using in-memory MongoDB (data is not persisted): ${conn.connection.host}`);
  } catch (err) {
    console.error(`Could not start in-memory MongoDB: ${err.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
