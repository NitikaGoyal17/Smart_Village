// src/middleware/errorHandler.js
// Central error handler — catches all errors thrown in controllers

const logger     = require('../utils/logger');
const ApiResponse = require('../utils/apiResponse');

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message    = err.message    || 'Internal Server Error';

  // ── Mongoose CastError (bad ObjectId) ───────────────────
  if (err.name === 'CastError') {
    message    = `Invalid ${err.path}: ${err.value}`;
    statusCode = 400;
  }

  // ── Mongoose Duplicate Key ───────────────────────────────
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    message    = `${field} already exists — please use a different value`;
    statusCode = 409;
  }

  // ── Mongoose Validation Error ────────────────────────────
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(e => ({
      field:   e.path,
      message: e.message,
    }));
    return ApiResponse.validationError(res, errors);
  }

  // ── JWT Errors ────────────────────────────────────────────
  if (err.name === 'JsonWebTokenError')  { message = 'Invalid token'; statusCode = 401; }
  if (err.name === 'TokenExpiredError')  { message = 'Token expired';  statusCode = 401; }

  // ── Log unexpected server errors ─────────────────────────
  if (statusCode >= 500) {
    logger.error(`[${req.method}] ${req.originalUrl} — ${err.message}`, { stack: err.stack });
  }

  return ApiResponse.error(res, message, statusCode);
};

// ── 404 for unmatched routes ──────────────────────────────────
const notFound = (req, res) => {
  ApiResponse.notFound(res, `Route ${req.originalUrl} not found`);
};

module.exports = { errorHandler, notFound };
