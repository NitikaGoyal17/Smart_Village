// src/services/cronJobs.js
// Scheduled background tasks using node-cron
// Simulates IoT sensor data push & automated reporting

const cron        = require('node-cron');
const VillageData = require('../models/VillageData');
const Complaint   = require('../models/Complaint');
const logger      = require('../utils/logger');

// ── Helper: random int in range ────────────────────────────────
const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

// ── Job 1: Simulate IoT sensor snapshot every hour ─────────────
const simulateSensorPush = cron.schedule('0 * * * *', async () => {
  try {
    await VillageData.create({
      village:               'Main Village',
      district:              'Ludhiana',
      state:                 'Punjab',
      recordedAt:            new Date(),
      population:            14820,
      households:            3240,
      waterTankLevel:        rand(30, 95),
      waterSupplyHours:      rand(3, 6),
      householdsWithTap:     3100,
      electricityHours:      rand(14, 20),
      loadSheddingHours:     rand(4, 10),
      householdsElectrified: 3210,
      solarPanelsInstalled:  60,
      doctorsAvailable:      rand(3, 6),
      immunizationRate:      82,
    });
    logger.info('⏱️  [CRON] Sensor snapshot recorded');
  } catch (err) {
    logger.error('[CRON] Sensor push failed:', err.message);
  }
}, { scheduled: false }); // set to true to enable

// ── Job 2: Auto-close resolved complaints older than 30 days ───
const autoCloseComplaints = cron.schedule('0 2 * * *', async () => {
  try {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const result = await Complaint.updateMany(
      { status: 'Resolved', resolvedAt: { $lte: thirtyDaysAgo } },
      { $set: { status: 'Closed' } }
    );
    if (result.modifiedCount > 0) {
      logger.info(`⏱️  [CRON] Auto-closed ${result.modifiedCount} old resolved complaints`);
    }
  } catch (err) {
    logger.error('[CRON] Auto-close failed:', err.message);
  }
}, { scheduled: false });

// ── Job 3: Log daily complaint summary at midnight ──────────────
const dailySummary = cron.schedule('0 0 * * *', async () => {
  try {
    const today = new Date(); today.setHours(0,0,0,0);
    const [filed, resolved] = await Promise.all([
      Complaint.countDocuments({ createdAt: { $gte: today } }),
      Complaint.countDocuments({ status: 'Resolved', updatedAt: { $gte: today } }),
    ]);
    logger.info(`📊 [DAILY] Complaints filed: ${filed}, Resolved: ${resolved}`);
  } catch (err) {
    logger.error('[CRON] Daily summary failed:', err.message);
  }
}, { scheduled: false });

// ── Start all jobs ────────────────────────────────────────────
const startCronJobs = () => {
  if (process.env.NODE_ENV === 'production') {
    simulateSensorPush.start();
    autoCloseComplaints.start();
    dailySummary.start();
    logger.info('⏱️  Cron jobs started (production mode)');
  } else {
    logger.info('⏱️  Cron jobs skipped (development mode)');
  }
};

module.exports = startCronJobs;
