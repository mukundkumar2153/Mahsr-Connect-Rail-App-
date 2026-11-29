class TelemetryService {
  constructor() {
    this.io = null;
    this.intervalId = null;
    this.trainLocations = new Map(); // trainId -> telemetry state

    // Initialize state for default train MAHSR Express-201
    this.trainLocations.set('tr-201', {
      trainId: 'tr-201',
      trainNumber: 'MAHSR-201',
      name: 'MAHSR Express-201',
      currentStation: 'bkc',
      currentStationName: 'Mumbai BKC Terminal',
      nextStation: 'surat',
      nextStationName: 'Surat HSR Hub',
      speed: 295,
      maxSpeed: 320,
      status: 'ON_TIME',
      delayMinutes: 0,
      totalDistanceKm: 508.17,
      distanceCoveredKm: 142.5,
      progressPct: 28,
      platformNo: 2,
      gate: 'G-04 (Concourse B)',
      etaNextStation: '18 mins',
      lat: 20.1234,
      lng: 72.8543,
      movingDirection: 1, // 1 for Mumbai->Ahmedabad, -1 for Ahmedabad->Mumbai
      underseaTunnelActive: false
    });
  }

  attachSocketIO(io) {
    this.io = io;
    this.startSimulationLoop();
  }

  startSimulationLoop() {
    if (this.intervalId) return;

    this.intervalId = setInterval(() => {
      this.updateTrainPositions();
    }, 3000);
  }

  updateTrainPositions() {
    const state = this.trainLocations.get('tr-201');
    if (!state) return;

    // Advance train forward by 2.5 km per cycle (simulating high speed)
    let newDistance = state.distanceCoveredKm + 2.2;
    if (newDistance >= state.totalDistanceKm) {
      newDistance = 0; // Loop or reset to origin
    }

    state.distanceCoveredKm = parseFloat(newDistance.toFixed(2));
    state.progressPct = Math.round((newDistance / state.totalDistanceKm) * 100);

    // Realistic speed variation (280 to 320 km/h)
    state.speed = Math.floor(290 + Math.random() * 30);

    // Dynamic station progression
    if (newDistance < 60) {
      state.currentStationName = 'Mumbai BKC Terminal';
      state.nextStationName = 'Virar HSR';
      state.etaNextStation = `${Math.max(1, Math.round((60 - newDistance) / 4))} mins`;
      state.underseaTunnelActive = newDistance < 21; // First 21km undersea tunnel in Thane Creek!
    } else if (newDistance < 263.8) {
      state.currentStationName = 'Virar HSR';
      state.nextStationName = 'Surat HSR Hub';
      state.etaNextStation = `${Math.max(1, Math.round((263.8 - newDistance) / 4))} mins`;
      state.underseaTunnelActive = false;
    } else if (newDistance < 409.5) {
      state.currentStationName = 'Surat HSR Hub';
      state.nextStationName = 'Vadodara Central HSR';
      state.etaNextStation = `${Math.max(1, Math.round((409.5 - newDistance) / 4))} mins`;
      state.underseaTunnelActive = false;
    } else {
      state.currentStationName = 'Vadodara Central HSR';
      state.nextStationName = 'Ahmedabad Junction HSR';
      state.etaNextStation = `${Math.max(1, Math.round((503.2 - newDistance) / 4))} mins`;
      state.underseaTunnelActive = false;
    }

    // Broadcast telemetry via WebSockets
    if (this.io) {
      this.io.emit('train:telemetry', state);
    }
  }

  getLiveState(trainId = 'tr-201') {
    return this.trainLocations.get(trainId) || this.trainLocations.get('tr-201');
  }

  triggerPlatformChange(newPlatformNo = 3, reason = 'Operational optimization for faster turnaround') {
    const state = this.trainLocations.get('tr-201');
    if (!state) return;

    const oldPlatform = state.platformNo;
    state.platformNo = newPlatformNo;
    state.gate = `Gate G-0${newPlatformNo} (Concourse A)`;

    const alertPayload = {
      title: '⚠️ Platform Change Alert',
      message: `Attention Passengers: MAHSR-201 departure platform shifted from Platform ${oldPlatform} to Platform ${newPlatformNo}. Please follow terminal signage.`,
      type: 'GATE_CHANGE',
      oldPlatform,
      newPlatform: newPlatformNo,
      timestamp: new Date().toISOString()
    };

    if (this.io) {
      this.io.emit('train:platform_change', alertPayload);
      this.io.emit('passenger:notification', alertPayload);
    }

    return alertPayload;
  }

  broadcastCustomAlert(title, message, type = 'INFO') {
    const alertPayload = {
      title,
      message,
      type,
      timestamp: new Date().toISOString()
    };

    if (this.io) {
      this.io.emit('passenger:notification', alertPayload);
    }
    return alertPayload;
  }
}

module.exports = new TelemetryService();
