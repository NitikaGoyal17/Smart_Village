// src/models/Scheme.js — Government Welfare Schemes

const mongoose = require('mongoose');

const schemeSchema = new mongoose.Schema(
  {
    title:       { type: String, required: true, trim: true },
    shortName:   { type: String, trim: true },
    description: { type: String, required: true },
    category: {
      type: String,
      required: true,
      enum: [
        'Housing',
        'Water',
        'Electricity',
        'Agriculture',
        'Health',
        'Education',
        'Social Security',
        'Roads',
        'Women Empowerment',
        'Employment',
        'Finance',
        'Other',
      ],
    },
    ministry:    { type: String, required: true },
    level: {
      type: String,
      enum: ['Central', 'State', 'District'],
      default: 'Central',
    },
    status: {
      type:    String,
      enum:    ['Active', 'Upcoming', 'Closed'],
      default: 'Active',
    },
    eligibility:   { type: String },
    benefits:      [String],
    documents:     [String],
    applicationUrl: String,
    helplineNumber: String,
    launchDate:    Date,
    endDate:       Date,
    benefitAmount: String,
    icon:          String,
    isHighlighted: { type: Boolean, default: false },
    applicantsCount: { type: Number, default: 0 },
    approvedCount:   { type: Number, default: 0 },
    tags: [String],
    isActive: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

schemeSchema.index({ category: 1 });
schemeSchema.index({ status:   1 });
schemeSchema.index({ level:    1 });

module.exports = mongoose.model('Scheme', schemeSchema);
