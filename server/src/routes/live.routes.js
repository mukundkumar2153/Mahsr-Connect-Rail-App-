const express = require('express');
const router = express.Router();
const telemetryService = require('../services/telemetryService');

/**
 * 1. Get Live Train Telemetry
 */
router.get('/telemetry/:trainId?', (req, res) => {
  const trainId = req.params.trainId || 'tr-201';
  const data = telemetryService.getLiveState(trainId);
  return res.json({ telemetry: data });
});

/**
 * 2. Simulate Platform Change
 */
router.post('/trigger-platform-change', (req, res) => {
  const { newPlatform = 3 } = req.body;
  const alert = telemetryService.triggerPlatformChange(newPlatform);
  return res.json({
    message: 'Platform change simulated and broadcasted via WebSockets',
    alert
  });
});

/**
 * 3. Broadcast Smart Passenger Alert
 */
router.post('/send-alert', (req, res) => {
  const { title, message, type } = req.body;
  const alert = telemetryService.broadcastCustomAlert(
    title || 'MAHSR Passenger Announcement',
    message || 'Train is operating on schedule at 320 km/h.',
    type || 'INFO'
  );
  return res.json({ message: 'Alert broadcasted successfully', alert });
});

module.exports = router;
