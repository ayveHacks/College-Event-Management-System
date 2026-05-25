require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

// Import database (auto-connects on require)
const db = require('./config/db');

// Import routes
const authRoutes = require('./routes/auth');
const studentRoutes = require('./routes/students');
const eventRoutes = require('./routes/events');
const venueRoutes = require('./routes/venues');
const organizerRoutes = require('./routes/organizers');
const registrationRoutes = require('./routes/registrations');
const participantRoutes = require('./routes/participants');
const paymentRoutes = require('./routes/payments');
const sponsorRoutes = require('./routes/sponsors');
const feedbackRoutes = require('./routes/feedback');
const reportRoutes = require('./routes/reports');
const chatRoutes = require('./routes/chat');

const app = express();

// ─── Middleware ───────────────────────────────────────────────
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// ─── Health Check ─────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'College Event Management API is running 🚀', timestamp: new Date() });
});

// ─── Routes ───────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/venues', venueRoutes);
app.use('/api/organizers', organizerRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api/participants', participantRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/sponsors', sponsorRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/chat', chatRoutes);

// ─── 404 Handler ──────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.path} not found.` });
});

// ─── Global Error Handler ─────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, message: 'Internal server error.' });
});

// ─── Start Server ─────────────────────────────────────────────
const { autoUpdateEventStatuses } = require('./controllers/eventController');
const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
  console.log(`\n🎓 College Event Management System Backend`);
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`📡 API Base: http://localhost:${PORT}/api`);
  console.log(`🏥 Health: http://localhost:${PORT}/api/health\n`);

  // Auto-update past events to Completed on startup
  await autoUpdateEventStatuses();

  // Re-check every hour
  setInterval(autoUpdateEventStatuses, 60 * 60 * 1000);
});

module.exports = app;

