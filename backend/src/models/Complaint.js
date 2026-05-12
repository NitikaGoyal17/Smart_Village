// src/models/Complaint.js
// ─────────────────────────────────────────────────────────────
// Complaint model — full lifecycle tracking
// ─────────────────────────────────────────────────────────────

const mongoose = require('mongoose');

const statusHistorySchema = new mongoose.Schema(
  {
    status:    { type: String, required: true },
    remark:    { type: String, default: '' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true, _id: false }
);

const complaintSchema = new mongoose.Schema(
  {
    complaintId: {
      type:   String,
      unique: true,
      // auto-generated in pre('save')
    },
    // ── Complainant info ──────────────────────────────────
    name:    { type: String, required: true, trim: true },
    phone:   { type: String, required: true },
    email:   { type: String, lowercase: true, trim: true },
    userId:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    // ── Location ──────────────────────────────────────────
    village:  { type: String, required: true, trim: true },
    sector:   { type: String, trim: true },
    district: { type: String, default: 'Ludhiana' },
    state:    { type: String, default: 'Punjab' },
    location: {
      type:        { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] }, // [lng, lat]
    },

    // ── Complaint details ─────────────────────────────────
    title:       { type: String, required: true, trim: true, minlength: 6, maxlength: 120 },
    description: { type: String, required: true, minlength: 20, maxlength: 1000 },
    category: {
      type: String,
      required: true,
      enum: [
        'Water Supply',
        'Electricity',
        'Road Damage',
        'Sanitation / Drainage',
        'School / Education',
        'Health Centre',
        'Street Lights',
        'Agriculture',
        'Land / Revenue',
        'Other',
      ],
    },
    priority: {
      type:    String,
      enum:    ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium',
    },
    attachments: [
      {
        filename:    String,
        originalName:String,
        url:         String,
        mimetype:    String,
        size:        Number,
        uploadedAt:  { type: Date, default: Date.now },
      },
    ],

    // ── Status tracking ───────────────────────────────────
    status: {
      type:    String,
      enum:    ['Pending', 'Acknowledged', 'In Progress', 'Resolved', 'Rejected', 'Closed'],
      default: 'Pending',
    },
    statusHistory: [statusHistorySchema],

    assignedTo:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    resolvedAt:   Date,
    resolutionNote: String,
    rating:       { type: Number, min: 1, max: 5 },
    feedback:     String,

    // ── Internal ──────────────────────────────────────────
    isActive:     { type: Boolean, default: true },
    tags:         [String],
  },
  {
    timestamps: true,
    toJSON:     { virtuals: true },
    toObject:   { virtuals: true },
  }
);

// ── Indexes ──────────────────────────────────────────────────
complaintSchema.index({ complaintId: 1 });
complaintSchema.index({ status:   1 });
complaintSchema.index({ category: 1 });
complaintSchema.index({ priority: 1 });
complaintSchema.index({ village:  1 });
complaintSchema.index({ userId:   1 });
complaintSchema.index({ createdAt: -1 });
complaintSchema.index({ location: '2dsphere' });

// ── Virtual: resolution time (days) ──────────────────────────
complaintSchema.virtual('resolutionDays').get(function () {
  if (!this.resolvedAt) return null;
  return Math.round((this.resolvedAt - this.createdAt) / (1000 * 60 * 60 * 24));
});

// ── Auto-generate complaintId ─────────────────────────────────
complaintSchema.pre('save', async function (next) {
  if (!this.complaintId) {
    const count = await mongoose.model('Complaint').countDocuments();
    this.complaintId = `SVD-${String(count + 1).padStart(5, '0')}`;
  }

  // push initial status into history
  if (this.isNew) {
    this.statusHistory.push({ status: 'Pending', remark: 'Complaint registered' });
  }
  next();
});

module.exports = mongoose.model('Complaint', complaintSchema);
