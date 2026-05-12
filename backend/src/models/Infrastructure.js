// src/models/Infrastructure.js

const mongoose = require('mongoose');

const maintenanceLogSchema = new mongoose.Schema({
  date:        { type: Date, default: Date.now },
  description: { type: String, required: true },
  cost:        Number,
  performedBy: String,
  nextDue:     Date,
}, { timestamps: true });

const infrastructureSchema = new mongoose.Schema(
  {
    name:     { type: String, required: true, trim: true },
    type: {
      type: String,
      required: true,
      enum: [
        'Water Supply',
        'Electricity',
        'Roads',
        'Schools',
        'Health Centres',
        'Sanitation',
        'Internet / Telecom',
        'Street Lights',
        'Community Buildings',
        'Agricultural',
        'Other',
      ],
    },

    // ── Location ──────────────────────────────────────────
    village:  { type: String, required: true },
    sector:   String,
    district: { type: String, default: 'Ludhiana' },
    location: {
      type:        { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] },
    },
    address: String,

    // ── Status & condition ────────────────────────────────
    status: {
      type:    String,
      enum:    ['Operational', 'Partial', 'Under Maintenance', 'Offline', 'Upcoming'],
      default: 'Operational',
    },
    condition: {
      type:    String,
      enum:    ['Excellent', 'Good', 'Fair', 'Poor', 'Critical'],
      default: 'Good',
    },
    coveragePercent: { type: Number, min: 0, max: 100, default: 0 },

    // ── Metadata / stats ──────────────────────────────────
    capacity:        String,   // e.g. "2,00,000 L"
    currentLevel:    Number,   // % for water tank etc.
    householdsCovered: Number,
    totalHouseholds:   Number,
    yearBuilt:       Number,
    lastInspected:   Date,
    nextInspection:  Date,
    fundingSource:   String,   // e.g. "JJM", "PMGSY", "State"
    estimatedCost:   Number,   // ₹
    completionDate:  Date,

    // ── Dynamic details (key-value pairs) ────────────────
    details: [
      {
        key:   String,
        value: String,
      },
    ],

    // ── Maintenance history ───────────────────────────────
    maintenanceLogs: [maintenanceLogSchema],

    // ── Attachments / images ─────────────────────────────
    images: [String],

    isActive:  { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  {
    timestamps: true,
    toJSON:     { virtuals: true },
    toObject:   { virtuals: true },
  }
);

infrastructureSchema.index({ type:    1 });
infrastructureSchema.index({ status:  1 });
infrastructureSchema.index({ village: 1 });
infrastructureSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Infrastructure', infrastructureSchema);
