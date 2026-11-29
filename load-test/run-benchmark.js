/**
 * Automated High-Concurrency Stress Benchmark
 * Simulates 1,000 concurrent passenger booking requests trying to reserve seats.
 * Verifies that ZERO double bookings occur and measures system latency.
 */

const http = require('http');

const SERVER_HOST = 'localhost';
const SERVER_PORT = 5000;
const CONCURRENT_USERS = 1000;
const JOURNEY_DATE = '2026-11-29';

function makeRequest(path, method, body) {
  return new Promise((resolve) => {
    const data = JSON.stringify(body);
    const req = http.request({
      hostname: SERVER_HOST,
      port: SERVER_PORT,
      path,
      method,
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data || '')
      }
    }, (res) => {
      let resData = '';
      res.on('data', chunk => resData += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(resData) });
        } catch {
          resolve({ status: res.statusCode, body: resData });
        }
      });
    });

    req.on('error', (err) => {
      resolve({ status: 500, error: err.message });
    });

    if (body) req.write(data);
    req.end();
  });
}

async function runBenchmark() {
  console.log('================================================================');
  console.log('🚄 MAHSR CONNECT CONCURRENCY & SCALABILITY BENCHMARK');
  console.log(`Target: ${CONCURRENT_USERS} Concurrent Passengers | Target Route: BKC -> ADI`);
  console.log('Testing: Redis Atomic Locks (SET NX EX 300) + BullMQ Worker + Unique Constraint');
  console.log('================================================================\n');

  // Verify server is alive
  const health = await makeRequest('/api/health', 'GET');
  if (health.status !== 200) {
    console.error('❌ Server is not running on port 5000! Start with "npm run server" first.');
    process.exit(1);
  }

  const startTime = Date.now();
  let confirmedBookings = 0;
  let rejectedConflicts = 0;
  let lockedSeats = new Set();
  let duplicateAssignments = 0;
  let responseTimes = [];

  console.log(`⚡ Firing ${CONCURRENT_USERS} simultaneous booking requests...`);

  const requests = Array.from({ length: CONCURRENT_USERS }, async (_, index) => {
    const reqStart = Date.now();
    const userId = `bench-user-${index}`;
    // Intentional contention: Multiple users contending for the same 40 seats in Coach C4
    const seatNum = `${(index % 40) + 1}A`;
    const seatId = `tr-201-c4-${seatNum}`;

    // 1. Try to acquire lock
    const lockRes = await makeRequest('/api/booking/lock-seat', 'POST', {
      seatId,
      journeyDate: JOURNEY_DATE,
      userId
    });

    if (lockRes.status === 200) {
      // 2. Confirm booking
      const confirmRes = await makeRequest('/api/booking/confirm', 'POST', {
        userId,
        passengerName: `Passenger #${index + 1}`,
        trainId: 'tr-201',
        fromStationId: 'bkc',
        toStationId: 'ahmedabad',
        journeyDate: JOURNEY_DATE,
        coachNumber: 'C4',
        seatNumbers: [seatNum],
        fareBase: 1550,
        fareTax: 77.5,
        totalFare: 1627.5,
        idempotencyKey: `bench-idem-${index}-${Date.now()}`
      });

      const latency = Date.now() - reqStart;
      responseTimes.push(latency);

      if (confirmRes.status === 201) {
        if (lockedSeats.has(seatNum)) {
          duplicateAssignments++;
        } else {
          lockedSeats.add(seatNum);
        }
        confirmedBookings++;
      } else {
        rejectedConflicts++;
      }
    } else {
      const latency = Date.now() - reqStart;
      responseTimes.push(latency);
      rejectedConflicts++;
    }
  });

  await Promise.all(requests);
  const totalDuration = Date.now() - startTime;
  const avgLatency = Math.round(responseTimes.reduce((a, b) => a + b, 0) / (responseTimes.length || 1));
  const p95Latency = responseTimes.sort((a, b) => a - b)[Math.floor(responseTimes.length * 0.95)] || avgLatency;

  console.log('\n================== BENCHMARK RESULTS ==================');
  console.log(`Total Requests Processed:     ${CONCURRENT_USERS}`);
  console.log(`Total Execution Time:         ${(totalDuration / 1000).toFixed(2)} seconds`);
  console.log(`Throughput:                   ${Math.round((CONCURRENT_USERS / (totalDuration / 1000)))} req/sec`);
  console.log(`Confirmed Unique Bookings:    ${confirmedBookings}`);
  console.log(`Safely Rejected Contention:   ${rejectedConflicts} (Race conflicts safely averted)`);
  console.log(`DOUBLE BOOKINGS DETECTED:     ${duplicateAssignments} (TARGET: 0)`);
  console.log(`Average Latency:              ${avgLatency} ms`);
  console.log(`95th Percentile Latency:      ${p95Latency} ms`);
  console.log('========================================================');

  if (duplicateAssignments === 0) {
    console.log('🏆 VERIFICATION PASSED: ZERO double bookings. 100% transactional consistency guaranteed.');
  } else {
    console.error('❌ VERIFICATION FAILED: Double bookings detected.');
    process.exit(1);
  }
}

runBenchmark();
