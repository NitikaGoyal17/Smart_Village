// src/models/VillageData.js
// Stores periodic village sensor/stat snapshots for analytics

const mongoose = require('mongoose');

const villageDataSchema = new mongoose.Schema(
  {
    village:  { type: String, required: true },
    district: { type: String, default: 'Ludhiana' },
    state:    { type: String, default: 'Punjab' },
    recordedAt: { type: Date, default: Date.now },

    // ── Population ────────────────────────────────────────
    population:    Number,
    households:    Number,
    maleCount:     Number,
    femaleCount:   Number,
    literacyRate:  Number,  // %

    // ── Water ─────────────────────────────────────────────
    waterTankLevel:    Number,  // %
    waterSupplyHours:  Number,  // hrs/day
    householdsWithTap: Number,

    // ── Electricity ───────────────────────────────────────
    electricityHours:        Number,
    loadSheddingHours:       Number,
    householdsElectrified:   Number,
    solarPanelsInstalled:    Number,

    // ── Roads ─────────────────────────────────────────────
    totalRoadKm:   Number,
    puccaRoadKm:   Number,
    kacchaRoadKm:  Number,

    // ── Health ────────────────────────────────────────────
    phcCount:           Number,
    doctorsAvailable:   Number,
    immunizationRate:   Number,  // %

    // ── Education ─────────────────────────────────────────
    schoolCount:          Number,
    totalStudents:        Number,
    teacherCount:         Number,
    dropoutRate:          Number, // %

    // ── Sanitation ────────────────────────────────────────
    odfStatus:            Boolean,
    householdsWithToilet: Number,
    drainCoverageKm:      Number,

    // ── Agriculture ───────────────────────────────────────
    cultivatedLandHa:     Number,
    mainCrops:            [String],
    irrigatedLandHa:      Number,
  },
  { timestamps: true }
);

villageDataSchema.index({ village: 1, recordedAt: -1 });
villageDataSchema.index({ recordedAt: -1 });

module.exports = mongoose.model('VillageData', villageDataSchema);
