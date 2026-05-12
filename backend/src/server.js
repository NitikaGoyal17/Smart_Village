// src/server.js
// ─────────────────────────────────────────────────────────────
//  Smart Village Dashboard — Express Server
//  Ministry of Rural Development
// ─────────────────────────────────────────────────────────────

const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const express        = require('express');
const cors           = require('cors');
const helmet         = require('helmet');
const morgan         = require('morgan');
const compression    = require('compression');
const rateLimit      = require('express-rate-limit');
const mongoSanitize  = require('express-mongo-sanitize');
const cookieParser   = require('cookie-parser');

const connectDB      = require('./config/db');
const logger         = require('./utils/logger');
const startCronJobs  = require('./services/cronJobs');
const { errorHandler, notFound } = require('./middleware/errorHandler');

// ── Route imports ──────────────────────────────────────────────
const authRoutes           = require('./routes/authRoutes');
const complaintRoutes      = require('./routes/complaintRoutes');
const infrastructureRoutes = require('./routes/infrastructureRoutes');
const schemeRoutes         = require('./routes/schemeRoutes');
const analyticsRoutes      = require('./routes/analyticsRoutes');
const villageRoutes        = require('./routes/villageRoutes');
const userRoutes           = require('./routes/userRoutes');
const registrationRoutes   = require('./routes/registrationRoutes');

// ── Connect Database ───────────────────────────────────────────
connectDB();

const app = express();

// ── Security middleware ────────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }, // allow file serving
}));

// ── CORS ───────────────────────────────────────────────────────
const allowedOrigins = [
  process.env.CLIENT_URL || 'http://localhost:4200',  // Angular dev
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:5500',
  'http://127.0.0.1:5501',
  'http://localhost:5173',
];
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS blocked: ${origin}`));
    }
  },
  credentials:     true,
  methods:         ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],
  allowedHeaders:  ['Content-Type','Authorization'],
}));

// ── Rate limiting ──────────────────────────────────────────────
const limiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max:      Number(process.env.RATE_LIMIT_MAX)        || 100,
  message:  { success: false, message: 'Too many requests — please try again later' },
  standardHeaders: true,
  legacyHeaders:   false,
});
app.use('/api', limiter);

// ── Auth-specific stricter limit ───────────────────────────────
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max:      20,
  message: { success: false, message: 'Too many login attempts — try after 15 minutes' },
});
app.use('/api/auth/login',    authLimiter);
app.use('/api/auth/register', authLimiter);

// ── Body parsers ───────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ── Sanitize MongoDB operators in user input ───────────────────
app.use(mongoSanitize());

// ── Compression ────────────────────────────────────────────────
app.use(compression());
app.use(cookieParser());

// ── HTTP request logger ────────────────────────────────────────
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('combined', {
    stream: { write: (msg) => logger.info(msg.trim()) },
  }));
}

// ── Static file serving (uploads) ─────────────────────────────
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// ── Health check ───────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    status:    'OK',
    service:   'Smart Village Dashboard API',
    version:   '1.0.0',
    env:       process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
    uptime:    `${Math.floor(process.uptime())}s`,
  });
});

// ── API routes ─────────────────────────────────────────────────
const API = '/api';

app.use(`${API}/auth`,           authRoutes);
app.use(`${API}/complaints`,     complaintRoutes);
app.use(`${API}/infrastructure`, infrastructureRoutes);
app.use(`${API}/schemes`,        schemeRoutes);
app.use(`${API}/analytics`,      analyticsRoutes);
app.use(`${API}/village`,        villageRoutes);
app.use(`${API}/users`,          userRoutes);
app.use(`${API}/registration-requests`, registrationRoutes);

// ── API root info ──────────────────────────────────────────────
app.get(`${API}`, (req, res) => {
  res.json({
    success: true,
    service: 'Smart Village Dashboard REST API',
    version: '1.0.0',
    client:  'Ministry of Rural Development',
    stack:   'Node.js · Express · MongoDB · Angular',
    endpoints: {
      auth:           `${API}/auth`,
      complaints:     `${API}/complaints`,
      infrastructure: `${API}/infrastructure`,
      schemes:        `${API}/schemes`,
      analytics:      `${API}/analytics`,
      village:        `${API}/village`,
      users:          `${API}/users`,
      health:         '/health',
    },
  });
});

// ── 404 & Error Handlers ───────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ── Start server ───────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  logger.info(`🚀 Server running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
  logger.info(`📡 API Base URL: http://localhost:${PORT}/api`);
  startCronJobs();
});

// ── Graceful shutdown ──────────────────────────────────────────
const shutdown = (signal) => {
  logger.info(`${signal} received — shutting down gracefully...`);
  server.close(() => {
    logger.info('✅ HTTP server closed');
    require('mongoose').connection.close(false, () => {
      logger.info('✅ MongoDB connection closed');
      process.exit(0);
    });
  });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT',  () => shutdown('SIGINT'));

// ── Unhandled rejection safety net ────────────────────────────
process.on('unhandledRejection', (err) => {
  logger.error('Unhandled Promise Rejection:', err.message);
  server.close(() => process.exit(1));
});

module.exports = app; // for testing
