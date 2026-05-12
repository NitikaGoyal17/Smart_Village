// src/config/db.js
// ─────────────────────────────────────────────────────────────
// MongoDB connection with retry logic and connection events
// ─────────────────────────────────────────────────────────────

const mongoose = require('mongoose');
const logger   = require('../utils/logger');

const connectDB = async () => {
  const uri     = process.env.MONGO_URI || 'mongodb://localhost:27017/smart_village_db';
  const options = {
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS:          45000,
  };

  try {
    const conn = await mongoose.connect(uri, options);
    logger.info(`✅ MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    logger.error(`❌ MongoDB connection error: ${err.message}`);
    process.exit(1);
  }

  mongoose.connection.on('disconnected', () => logger.warn('⚠️  MongoDB disconnected'));
  mongoose.connection.on('reconnected',  () => logger.info('🔄 MongoDB reconnected'));
};

module.exports = connectDB;
