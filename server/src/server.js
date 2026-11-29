const http = require('http');
const express = require('express');
const cors = require('cors');
const { Server } = require('socket.io');
const rateLimit = require('express-rate-limit');
const config = require('./config/config');

// Routes
const authRoutes = require('./routes/auth.routes');
const journeyRoutes = require('./routes/journey.routes');
const bookingRoutes = require('./routes/booking.routes');
const liveRoutes = require('./routes/live.routes');
const assistantRoutes = require('./routes/assistant.routes');

// Services
const telemetryService = require('./services/telemetryService');

const app = express();
const server = http.createServer(app);

// Setup Socket.IO with CORS
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Rate Limiter to protect high-concurrency booking endpoints
const apiLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many requests from this IP. MAHSR Virtual Waiting Room engaged to prevent server overload.'
  }
});

app.use('/api/', apiLimiter);

// Virtual Waiting Room Middleware (Simulation)
let activeSimulatedConnections = 0;
app.use((req, res, next) => {
  if (config.waitingRoom.enabled && activeSimulatedConnections > config.waitingRoom.threshold) {
    const queuePosition = activeSimulatedConnections - config.waitingRoom.threshold + 1;
    return res.status(429).json({
      waitingRoom: true,
      message: 'High traffic detected on MAHSR High-Speed Booking Engine.',
      queuePosition,
      estimatedWaitSeconds: queuePosition * 2
    });
  }
  next();
});

// Register Routes
app.use('/api/auth', authRoutes);
app.use('/api/journey', journeyRoutes);
app.use('/api/booking', bookingRoutes);
app.use('/api/live', liveRoutes);
app.use('/api/assistant', assistantRoutes);

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'HEALTHY',
    service: 'MAHSR Connect High-Speed Rail Core Engine',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    region: 'Mumbai-Ahmedabad Corridor'
  });
});

// Socket.IO event listeners
io.on('connection', (socket) => {
  console.log(`Bullet train client connected: ${socket.id}`);

  // Send current state immediately upon connection
  socket.emit('train:telemetry', telemetryService.getLiveState());

  socket.on('disconnect', () => {
    // disconnected
  });
});

// Attach Socket.IO to telemetry engine
telemetryService.attachSocketIO(io);

// Start server
server.listen(config.port, () => {
  console.log(`🚅 MAHSR Connect Server running on http://localhost:${config.port}`);
  console.log(`⚡ Real-time Telemetry WebSocket initialized`);
  console.log(`🛡️ Rate limiting and Virtual Waiting Room active`);
});

module.exports = { app, server, io };
