const express = require('express');
const router = express.Router();
const seatLockService = require('../services/seatLockService');
const bookingQueue = require('../services/bookingQueue');
const qrService = require('../services/qrService');
const dbManager = require('../db/db');

/**
 * 1. Acquire 5-minute Seat Lock (SET NX EX 300)
 */
router.post('/lock-seat', async (req, res) => {
  const { seatId, journeyDate, userId = 'usr-101' } = req.body;

  if (!seatId || !journeyDate) {
    return res.status(400).json({ error: 'seatId and journeyDate are required.' });
  }

  const store = dbManager.getStore();
  const seatKey = `${seatId}_${journeyDate}`;

  // Check if already booked in DB
  if (store.booking_seats.has(seatKey)) {
    return res.status(409).json({ error: 'Seat has already been booked.' });
  }

  const result = await seatLockService.acquireLock(seatId, journeyDate, userId, 300);
  if (!result.success) {
    return res.status(423).json({ error: result.message });
  }

  return res.json({
    message: 'Seat locked successfully for 5 minutes.',
    seatId,
    remainingSeconds: result.remainingSeconds,
    expiresAt: result.expiresAt
  });
});

/**
 * 2. Release Seat Lock
 */
router.post('/release-seat', async (req, res) => {
  const { seatId, journeyDate, userId = 'usr-101' } = req.body;

  if (!seatId || !journeyDate) {
    return res.status(400).json({ error: 'seatId and journeyDate are required.' });
  }

  await seatLockService.releaseLock(seatId, journeyDate, userId);
  return res.json({ message: 'Seat lock released.' });
});

/**
 * 3. Confirm Booking with Idempotency Key & Queue
 */
router.post('/confirm', async (req, res) => {
  const {
    userId = 'usr-101',
    passengerName,
    trainId,
    fromStationId,
    toStationId,
    journeyDate,
    coachNumber,
    seatNumbers,
    fareBase,
    fareTax,
    totalFare,
    idempotencyKey
  } = req.body;

  if (!trainId || !fromStationId || !toStationId || !journeyDate || !coachNumber || !seatNumbers || seatNumbers.length === 0) {
    return res.status(400).json({ error: 'Missing required booking fields.' });
  }

  try {
    const queueResult = await bookingQueue.enqueueBooking({
      userId,
      passengerName,
      trainId,
      fromStationId,
      toStationId,
      journeyDate,
      coachNumber,
      seatNumbers,
      fareBase,
      fareTax,
      totalFare,
      idempotencyKey: idempotencyKey || `idem-${Date.now()}-${Math.random()}`
    });

    const booking = queueResult.booking;
    const { qrDataUrl, payload } = await qrService.generateTicketQR(booking);

    booking.qr_code_data_url = qrDataUrl;
    booking.qr_payload = payload;

    return res.status(201).json({
      message: 'Booking confirmed successfully!',
      booking
    });
  } catch (err) {
    console.error('Booking failed:', err.message);
    return res.status(409).json({ error: err.message });
  }
});

/**
 * 4. Get My Bookings
 */
router.get('/my-bookings', (req, res) => {
  const { userId = 'usr-101' } = req.query;
  const store = dbManager.getStore();

  const userBookings = store.bookings.filter(b => !b.user_id || b.user_id === userId);
  return res.json({
    total: userBookings.length,
    bookings: userBookings
  });
});

/**
 * 5. Get Booking by PNR
 */
router.get('/:pnr', async (req, res) => {
  const { pnr } = req.params;
  const store = dbManager.getStore();

  const booking = store.bookings.find(b => b.pnr.toUpperCase() === pnr.toUpperCase());
  if (!booking) {
    return res.status(404).json({ error: 'Booking not found with specified PNR.' });
  }

  if (!booking.qr_code_data_url) {
    const { qrDataUrl, payload } = await qrService.generateTicketQR(booking);
    booking.qr_code_data_url = qrDataUrl;
    booking.qr_payload = payload;
  }

  return res.json({ booking });
});

/**
 * 6. Cancel Booking
 */
router.post('/cancel/:pnr', (req, res) => {
  const { pnr } = req.params;
  const store = dbManager.getStore();

  const booking = store.bookings.find(b => b.pnr.toUpperCase() === pnr.toUpperCase());
  if (!booking) {
    return res.status(404).json({ error: 'Booking not found.' });
  }

  booking.status = 'CANCELLED';

  // Release booking_seats entries
  for (const seatNum of booking.seat_numbers) {
    const seatKey = `${booking.train_id}-${booking.coach_number.toLowerCase()}-${seatNum}_${booking.journey_date}`;
    store.booking_seats.delete(seatKey);
  }

  return res.json({
    message: `Booking ${pnr} has been successfully cancelled. Refund of ₹${booking.total_fare - 250} will be credited within 2 hours.`,
    booking
  });
});

module.exports = router;
