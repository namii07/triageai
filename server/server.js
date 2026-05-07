require('dotenv').config();
const express    = require('express');
const http       = require('http');
const socketIo   = require('socket.io');
const cors       = require('cors');
const helmet     = require('helmet');
const jwt        = require('jsonwebtoken');

const { connectDB }      = require('./config/db');
const { connectRedis }   = require('./config/redis');
const { apiLimiter }     = require('./middleware/rateLimiter');
const errorHandler       = require('./middleware/errorHandler');
const autoEscalationJob  = require('./cron/autoEscalation');
const logger             = require('./utils/logger');

// Routes (versioned)
const authRoutes         = require('./api/v1/auth/auth.routes');
const complaintRoutes    = require('./api/v1/complaints/complaint.routes');
const notificationRoutes = require('./api/v1/notifications/notification.routes');
const trackRoutes        = require('./api/v1/track/track.routes');
const auditRoutes        = require('./api/v1/audit/audit.routes');

const app    = express();
const server = http.createServer(app);
const io     = socketIo(server, {
  cors: {
    origin:      process.env.CLIENT_URL || 'http://localhost:5173',
    methods:     ['GET', 'POST'],
    credentials: true
  }
});

// ── DB + Cache ───────────────────────────────────────────────────────────────
connectDB();
connectRedis();

// ── Security middleware ───────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin:      process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(apiLimiter);

// ── Request logger ────────────────────────────────────────────────────────────
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    logger.info(`${req.method} ${req.originalUrl} ${res.statusCode} — ${Date.now() - start}ms`, {
      ip:     req.ip,
      userId: req.user?.id
    });
  });
  next();
});

// ── Socket.io auth ────────────────────────────────────────────────────────────
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (token) {
    try {
      const decoded    = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId    = decoded.id;
      socket.userRole  = decoded.role;
    } catch (_) {}
  }
  next();
});

io.on('connection', (socket) => {
  logger.info(`Socket connected: ${socket.id}`);

  // Join user's private room for targeted notifications
  if (socket.userId) {
    socket.join(`user:${socket.userId}`);
    logger.info(`Socket ${socket.id} joined room user:${socket.userId}`);
  }

  socket.on('disconnect', () => logger.info(`Socket disconnected: ${socket.id}`));
});

// Attach io to every request
app.use((req, res, next) => { req.io = io; next(); });

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/v1/auth',          authRoutes);
app.use('/api/v1/complaints',    complaintRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/track',         trackRoutes);
app.use('/api/v1/audit',         auditRoutes);

// Keep old paths working so frontend doesn't break yet
app.use('/api/auth',       authRoutes);
app.use('/api/complaints', complaintRoutes);

app.get('/', (req, res) => res.json({ message: 'TriageAI API v1', status: 'running' }));

// 404 handler
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));

// ── Centralized error handler (MUST be last) ──────────────────────────────────
app.use(errorHandler);

// ── Jobs ──────────────────────────────────────────────────────────────────────
autoEscalationJob(io);

// ── Start ─────────────────────────────────────────────────────────────────────
const PORT = parseInt(process.env.PORT, 10) || 5000;
server.listen(PORT, () => {
  logger.info(`TriageAI server running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
  logger.info('Auto-escalation cron job started');
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    logger.error(`Port ${PORT} is already in use. Stop the process using that port or set a different PORT in your .env file.`);
  } else {
    logger.error('Server error during startup', err);
  }
  process.exit(1);
});
