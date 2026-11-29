/**
 * Standalone MAHSR Train Telemetry Simulator
 * Simulates high-speed E5 Shinkansen train running at 320 km/h along the 508 km corridor.
 * Connects to the MAHSR Socket.IO server to broadcast telemetry updates.
 */

const { io } = require('socket.io-client');

const SERVER_URL = process.env.SERVER_URL || 'http://localhost:5000';
console.log(`Connecting simulator to MAHSR core server at ${SERVER_URL}...`);

const socket = io(SERVER_URL);

const STATIONS = [
  { name: 'Mumbai BKC Terminal', km: 0.0 },
  { name: 'Thane HSR', km: 26.5 },
  { name: 'Virar HSR', km: 64.9 },
  { name: 'Boisar HSR', km: 110.2 },
  { name: 'Vapi HSR', km: 167.3 },
  { name: 'Bilimora HSR', km: 211.8 },
  { name: 'Surat HSR Hub', km: 263.8 },
  { name: 'Bharuch HSR', km: 338.2 },
  { name: 'Vadodara Central HSR', km: 409.5 },
  { name: 'Anand HSR', km: 448.1 },
  { name: 'Ahmedabad Junction HSR', km: 503.2 },
  { name: 'Sabarmati Hub', km: 508.17 }
];

let distanceKm = 142.5; // Starting halfway between Mumbai and Surat
let speedKmh = 315;
let direction = 1;

socket.on('connect', () => {
  console.log('✅ Connected to MAHSR Core Socket.IO engine. Starting telemetry pulse...');

  setInterval(() => {
    // Increment distance
    distanceKm += 2.5 * direction;
    if (distanceKm >= 508) {
      distanceKm = 508;
      direction = -1; // turnaround
    } else if (distanceKm <= 0) {
      distanceKm = 0;
      direction = 1;
    }

    // Determine current & next station
    let currentStation = STATIONS[0];
    let nextStation = STATIONS[STATIONS.length - 1];

    for (let i = 0; i < STATIONS.length - 1; i++) {
      if (distanceKm >= STATIONS[i].km && distanceKm <= STATIONS[i + 1].km) {
        currentStation = STATIONS[i];
        nextStation = STATIONS[i + 1];
        break;
      }
    }

    // Realistic speed jitter around 320 km/h
    speedKmh = Math.floor(305 + Math.random() * 20);

    const telemetryPacket = {
      trainId: 'tr-201',
      trainNumber: 'MAHSR-201',
      currentStationName: currentStation.name,
      nextStationName: nextStation.name,
      speed: speedKmh,
      distanceCoveredKm: parseFloat(distanceKm.toFixed(2)),
      progressPct: Math.round((distanceKm / 508.17) * 100),
      status: 'ON_TIME',
      delayMinutes: 0,
      timestamp: new Date().toISOString()
    };

    console.log(`[TELEMETRY] ${telemetryPacket.trainNumber} @ ${speedKmh} km/h | At: ${currentStation.name} -> Next: ${nextStation.name} | ${telemetryPacket.progressPct}%`);
  }, 3000);
});

socket.on('disconnect', () => {
  console.log('❌ Disconnected from MAHSR Core server.');
});
