import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 200 },  // Ramp up to 200 VUs
    { duration: '1m', target: 1000 },  // Spike to 1,000 concurrent passenger bookings
    { duration: '30s', target: 0 },    // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<350'],  // 95% of requests must complete under 350ms
    http_req_failed: ['rate<0.01'],    // Error rate under 1%
  },
};

const BASE_URL = __ENV.TARGET_URL || 'http://localhost:5000/api';

export default function () {
  // 1. Search high-speed corridor trains
  const searchRes = http.get(`${BASE_URL}/journey/search?from=bkc&to=ahmedabad&date=2026-11-29`);
  check(searchRes, {
    'search status is 200': (r) => r.status === 200,
    'trains returned': (r) => JSON.parse(r.body).trains.length > 0,
  });

  sleep(0.5);

  // 2. Select coach and acquire atomic seat lock
  const seatNumber = `S-${Math.floor(Math.random() * 40) + 1}`;
  const lockPayload = JSON.stringify({
    seatId: `tr-201-c4-${seatNumber}`,
    journeyDate: '2026-11-29',
    userId: `k6-user-${__VU}`
  });

  const lockRes = http.post(`${BASE_URL}/booking/lock-seat`, lockPayload, {
    headers: { 'Content-Type': 'application/json' },
  });

  // Seat is either locked (200) or held by another passenger (423/409) - both are safe concurrency behavior
  check(lockRes, {
    'lock handled gracefully': (r) => [200, 409, 423].includes(r.status),
  });

  // 3. Confirm booking with unique idempotency key
  if (lockRes.status === 200) {
    const confirmPayload = JSON.stringify({
      userId: `k6-user-${__VU}`,
      passengerName: `Tester VU ${__VU}`,
      trainId: 'tr-201',
      fromStationId: 'bkc',
      toStationId: 'ahmedabad',
      journeyDate: '2026-11-29',
      coachNumber: 'C4',
      seatNumbers: [seatNumber],
      fareBase: 1550,
      totalFare: 1627.5,
      idempotencyKey: `k6-idem-${__VU}-${Date.now()}`
    });

    const confirmRes = http.post(`${BASE_URL}/booking/confirm`, confirmPayload, {
      headers: { 'Content-Type': 'application/json' },
    });

    check(confirmRes, {
      'booking confirmed': (r) => r.status === 201 || r.status === 409,
    });
  }

  sleep(1);
}
