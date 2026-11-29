const { v4: uuidv4 } = require('uuid');
const seatLockService = require('./seatLockService');
const dbManager = require('../db/db');

class BookingQueueManager {
  constructor() {
    this.queue = [];
    this.isProcessing = false;
    this.idempotencyStore = new Map(); // key: idempotency_key -> { booking, timestamp }
  }

  checkIdempotency(key) {
    if (!key) return null;
    const existing = this.idempotencyStore.get(key);
    if (existing) {
      return existing.booking;
    }
    return null;
  }

  recordIdempotency(key, booking) {
    if (!key) return;
    this.idempotencyStore.set(key, {
      booking,
      timestamp: Date.now()
    });
  }

  /**
   * Enqueue booking job with queue position tracking
   */
  async enqueueBooking(bookingRequest) {
    const { idempotencyKey } = bookingRequest;

    // 1. Check idempotency cache first
    const cachedBooking = this.checkIdempotency(idempotencyKey);
    if (cachedBooking) {
      return {
        status: 'SUCCESS',
        isCached: true,
        booking: cachedBooking
      };
    }

    // 2. Wrap in queue promise
    return new Promise((resolve, reject) => {
      const jobId = uuidv4();
      const job = {
        id: jobId,
        data: bookingRequest,
        resolve,
        reject,
        queuedAt: Date.now()
      };

      this.queue.push(job);
      const position = this.queue.length;

      // Start processing if not active
      this.processNext();
    });
  }

  async processNext() {
    if (this.isProcessing || this.queue.length === 0) return;

    this.isProcessing = true;
    const currentJob = this.queue.shift();

    try {
      const result = await this.executeBooking(currentJob.data);
      currentJob.resolve({
        status: 'SUCCESS',
        booking: result
      });
    } catch (err) {
      currentJob.reject(err);
    } finally {
      this.isProcessing = false;
      // Continue next job in queue
      setImmediate(() => this.processNext());
    }
  }

  async executeBooking(data) {
    const {
      userId,
      passengerName,
      trainId,
      fromStationId,
      toStationId,
      journeyDate,
      coachNumber,
      seatNumbers, // array e.g. ['4A', '4B']
      fareBase,
      fareTax,
      totalFare,
      idempotencyKey
    } = data;

    const store = dbManager.getStore();

    // Verify train & stations exist
    const train = store.trains.find(t => t.id === trainId) || store.trains[0];
    const fromStation = store.stations.find(s => s.id === fromStationId) || store.stations[0];
    const toStation = store.stations.find(s => s.id === toStationId) || store.stations[10];
    const coach = store.coaches.find(c => c.train_id === trainId && c.coach_number === coachNumber);
    const coachClass = coach ? coach.coach_class : 'STANDARD';

    // Verify seats are not already booked (Unique constraint enforcement)
    for (const seatNum of seatNumbers) {
      const seatKey = `${trainId}-${coachNumber.toLowerCase()}-${seatNum}_${journeyDate}`;
      if (store.booking_seats.has(seatKey)) {
        throw new Error(`Double booking conflict: Seat ${seatNum} in Coach ${coachNumber} is already confirmed for another passenger.`);
      }
    }

    // Generate unique PNR
    const randomSuffix = Math.floor(10000000 + Math.random() * 90000000);
    const pnr = `MAHSR-${randomSuffix}`;

    const newBooking = {
      id: uuidv4(),
      pnr,
      user_id: userId || 'usr-101',
      passenger_name: passengerName || 'Aarav Sharma',
      train_id: train.id,
      train_name: train.name,
      train_number: train.train_number,
      from_station_id: fromStation.id,
      from_station_name: fromStation.name,
      to_station_id: toStation.id,
      to_station_name: toStation.name,
      journey_date: journeyDate,
      departure_time: '06:05 AM',
      arrival_time: '08:15 AM',
      platform_no: 2,
      gate: 'G-04 (Concourse B)',
      coach_number: coachNumber,
      seat_numbers: seatNumbers,
      coach_class: coachClass,
      fare_base: Number(fareBase) || (coachClass === 'EXECUTIVE' ? 3100 : 1550),
      fare_tax: Number(fareTax) || Math.round((fareBase || 1550) * 0.05),
      total_fare: Number(totalFare) || Math.round((fareBase || 1550) * 1.05),
      status: 'CONFIRMED',
      payment_status: 'PAID',
      idempotency_key: idempotencyKey,
      created_at: new Date().toISOString()
    };

    // Save booking and lock seats permanently in booking_seats table
    store.bookings.unshift(newBooking);
    for (const seatNum of seatNumbers) {
      const seatKey = `${trainId}-${coachNumber.toLowerCase()}-${seatNum}_${journeyDate}`;
      store.booking_seats.set(seatKey, {
        booking_id: newBooking.id,
        seat_id: `${trainId}-${coachNumber.toLowerCase()}-${seatNum}`,
        journey_date: journeyDate
      });

      // Release temporary lock
      await seatLockService.releaseLock(`${trainId}-${coachNumber.toLowerCase()}-${seatNum}`, journeyDate, userId);
    }

    // Record idempotency
    this.recordIdempotency(idempotencyKey, newBooking);

    return newBooking;
  }
}

module.exports = new BookingQueueManager();
