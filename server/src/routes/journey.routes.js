const express = require('express');
const router = express.Router();
const dbManager = require('../db/db');
const seatLockService = require('../services/seatLockService');

/**
 * 1. Get all stations along the corridor
 */
router.get('/stations', (req, res) => {
  const store = dbManager.getStore();
  return res.json({
    stations: store.stations
  });
});

/**
 * 2. Search Journeys & Available Bullet Trains
 */
router.get('/search', (req, res) => {
  const { from = 'bkc', to = 'ahmedabad', date } = req.query;
  const store = dbManager.getStore();

  const journeyDate = date || new Date().toISOString().split('T')[0];

  // Find trains that service both 'from' and 'to' in valid direction
  const availableTrains = store.trains.filter(train => {
    const fromIndex = train.stops.indexOf(from);
    const toIndex = train.stops.indexOf(to);
    return fromIndex !== -1 && toIndex !== -1 && fromIndex < toIndex;
  }).map(train => {
    // Calculate departure & arrival timings
    const fromSchedule = store.schedules.find(s => s.train_id === train.id && s.station_id === from);
    const toSchedule = store.schedules.find(s => s.train_id === train.id && s.station_id === to);

    const fromStation = store.stations.find(s => s.id === from);
    const toStation = store.stations.find(s => s.id === to);

    const distanceKm = Math.abs((toStation?.distance_km || 508) - (fromStation?.distance_km || 0));
    const durationMins = Math.round((distanceKm / train.operating_speed_kmh) * 60) + 12; // with halts
    const hours = Math.floor(durationMins / 60);
    const mins = durationMins % 60;

    return {
      ...train,
      fromStation: fromStation?.name || 'Mumbai BKC',
      toStation: toStation?.name || 'Ahmedabad HSR',
      departureTime: fromSchedule ? fromSchedule.departure : '06:05 AM',
      arrivalTime: toSchedule ? toSchedule.arrival : '08:15 AM',
      duration: `${hours}h ${mins}m`,
      distanceKm: parseFloat(distanceKm.toFixed(1)),
      platformNo: fromSchedule ? fromSchedule.platform : 2,
      availableSeats: 248,
      journeyDate
    };
  });

  return res.json({
    from,
    to,
    date: journeyDate,
    totalTrains: availableTrains.length,
    trains: availableTrains
  });
});

/**
 * 3. Get Coaches for a train
 */
router.get('/coaches/:trainId', (req, res) => {
  const { trainId } = req.params;
  const store = dbManager.getStore();

  const coaches = store.coaches.filter(c => c.train_id === trainId);
  return res.json({
    trainId,
    coaches
  });
});

/**
 * 4. Get Seats for a coach with real-time status (Available / Booked / Locked)
 */
router.get('/seats/:coachId', async (req, res) => {
  const { coachId } = req.params;
  const { date, userId } = req.query;
  const journeyDate = date || new Date().toISOString().split('T')[0];

  const store = dbManager.getStore();
  const allSeats = store.seats.filter(s => s.coach_id === coachId);
  const activeLocks = await seatLockService.getActiveLocksForCoach(coachId, journeyDate, userId);
  const lockMap = new Map(activeLocks.map(l => [l.seatId, l]));

  const seatsWithStatus = allSeats.map(seat => {
    const bookingKey = `${seat.id}_${journeyDate}`;
    const isBooked = store.booking_seats.has(bookingKey);
    const lockInfo = lockMap.get(seat.id);

    let status = 'AVAILABLE';
    let lockExpiresIn = null;
    let isLockedByMe = false;

    if (isBooked) {
      status = 'BOOKED';
    } else if (lockInfo) {
      status = 'LOCKED';
      lockExpiresIn = lockInfo.remainingSeconds;
      isLockedByMe = lockInfo.isMine;
    }

    return {
      ...seat,
      status,
      lockExpiresIn,
      isLockedByMe
    };
  });

  return res.json({
    coachId,
    journeyDate,
    totalSeats: seatsWithStatus.length,
    availableCount: seatsWithStatus.filter(s => s.status === 'AVAILABLE').length,
    seats: seatsWithStatus
  });
});

module.exports = router;
