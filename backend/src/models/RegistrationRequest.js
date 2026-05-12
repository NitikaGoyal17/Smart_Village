// src/models/RegistrationRequest.js
// ─────────────────────────────────────────────────────────────
// User Registration Requests — Villagers request access from Admin
// ─────────────────────────────────────────────────────────────

const mongoose = require('mongoose');

const registrationRequestSchema = new mongoose.Schema(
  {
    name: {
      type:     String,
      required: [true, 'Name is required'],
      trim:     true,
      minlength: 2,
      maxlength: 80,
    },
    aadhar: {
      type:     String,
      required: [true, 'Aadhar is required'],
      unique:   true,
      trim:     true,
      match:    [/^\d{12}$/, 'Aadhar must be 12 digits'],
    },
    email: {
      type:     String,
      lowercase: true,
      trim:     true,
      match:    [/^\S+@\S+\.\S+$/, 'Invalid email format'],
      sparse:   true,
    },
    phone: {
      type:     String,
      required: [true, 'Phone is required'],
      match:    [/^[6-9]\d{9}$/, 'Invalid Indian phone number'],
    },
    village: {
      type:     String,
      required: [true, 'Village is required'],
      trim:     true,
    },
    sector: {
      type: String,
      trim: true,
    },
    district: {
      type:    String,
      default: 'Ludhiana',
    },
    state: {
      type:    String,
      default: 'Punjab',
    },
    reason: {
      type: String,
      trim: true,
    },
    status: {
      type:    String,
      enum:    ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    adminNotes: {
      type: String,
      trim: true,
    },
    processedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  'User',
    },
    processedAt: Date,
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
registrationRequestSchema.index({ aadhar: 1 });
registrationRequestSchema.index({ email: 1 });
registrationRequestSchema.index({ status: 1 });

module.exports = mongoose.model('RegistrationRequest', registrationRequestSchema);
