const { Pool } = require('pg');
const config = require('../config/config');

class DatabaseManager {
  constructor() {
    this.isPg = false;
    this.pool = null;
    this.inMemoryStore = {
      stations: [],
      trains: [],
      schedules: [],
      coaches: [],
      seats: [],
      users: [],
      bookings: [],
      booking_seats: new Map(), // key: `${seat_id}_${journey_date}` -> value
      train_status: new Map(),
      platforms: [],
      notifications: []
    };

    this.init();
  }

  async init() {
    if (config.databaseUrl && config.databaseUrl.startsWith('postgres')) {
      try {
        this.pool = new Pool({
          connectionString: config.databaseUrl,
          ssl: { rejectUnauthorized: false }
        });
        const res = await this.pool.query('SELECT NOW()');
        console.log('Connected to Supabase PostgreSQL:', res.rows[0].now);
        this.isPg = true;
        return;
      } catch (err) {
        console.warn('⚠️ Could not connect to external PostgreSQL, falling back to embedded in-memory database:', err.message);
        this.isPg = false;
      }
    }

    // Initialize in-memory seed
    this.seedInMemory();
  }

  seedInMemory() {
    // 1. Stations along Mumbai-Ahmedabad 508km alignment
    this.inMemoryStore.stations = [
      { id: 'bkc', name: 'Mumbai BKC Terminal', code: 'BKC', city: 'Mumbai', state: 'Maharashtra', distance_km: 0.0, has_undersea_tunnel: true, lat: 19.0657, lng: 72.8687, platforms: 6 },
      { id: 'thane', name: 'Thane HSR', code: 'THN', city: 'Thane', state: 'Maharashtra', distance_km: 26.5, has_undersea_tunnel: false, lat: 19.2183, lng: 72.9781, platforms: 4 },
      { id: 'virar', name: 'Virar HSR', code: 'VRR', city: 'Virar', state: 'Maharashtra', distance_km: 64.9, has_undersea_tunnel: false, lat: 19.4682, lng: 72.8021, platforms: 4 },
      { id: 'boisar', name: 'Boisar HSR', code: 'BSR', city: 'Boisar', state: 'Maharashtra', distance_km: 110.2, has_undersea_tunnel: false, lat: 19.8036, lng: 72.7538, platforms: 4 },
      { id: 'vapi', name: 'Vapi HSR', code: 'VPI', city: 'Vapi', state: 'Gujarat', distance_km: 167.3, has_undersea_tunnel: false, lat: 20.3712, lng: 72.9106, platforms: 4 },
      { id: 'bilimora', name: 'Bilimora HSR', code: 'BLM', city: 'Bilimora', state: 'Gujarat', distance_km: 211.8, has_undersea_tunnel: false, lat: 20.7638, lng: 72.9525, platforms: 4 },
      { id: 'surat', name: 'Surat HSR Hub', code: 'STH', city: 'Surat', state: 'Gujarat', distance_km: 263.8, has_undersea_tunnel: false, lat: 21.1702, lng: 72.8311, platforms: 6 },
      { id: 'bharuch', name: 'Bharuch HSR', code: 'BH', city: 'Bharuch', state: 'Gujarat', distance_km: 338.2, has_undersea_tunnel: false, lat: 21.7051, lng: 72.9959, platforms: 4 },
      { id: 'vadodara', name: 'Vadodara Central HSR', code: 'BRC', city: 'Vadodara', state: 'Gujarat', distance_km: 409.5, has_undersea_tunnel: false, lat: 22.3072, lng: 73.1812, platforms: 6 },
      { id: 'anand', name: 'Anand HSR', code: 'AND', city: 'Anand', state: 'Gujarat', distance_km: 448.1, has_undersea_tunnel: false, lat: 22.5645, lng: 72.9289, platforms: 4 },
      { id: 'ahmedabad', name: 'Ahmedabad Junction HSR', code: 'ADI', city: 'Ahmedabad', state: 'Gujarat', distance_km: 503.2, has_undersea_tunnel: false, lat: 23.0225, lng: 72.5714, platforms: 8 },
      { id: 'sabarmati', name: 'Sabarmati Multi-Modal Hub', code: 'SBT', city: 'Ahmedabad', state: 'Gujarat', distance_km: 508.17, has_undersea_tunnel: false, lat: 23.0784, lng: 72.5850, platforms: 6 }
    ];

    // 2. Trains
    this.inMemoryStore.trains = [
      {
        id: 'tr-201',
        train_number: 'MAHSR-201',
        name: 'MAHSR Express-201',
        type: 'E5 Shinkansen Super Express',
        max_speed_kmh: 350,
        operating_speed_kmh: 320,
        total_coaches: 8,
        rating: 4.9,
        fare_base_standard: 1550,
        fare_base_executive: 3100,
        stops: ['bkc', 'surat', 'vadodara', 'ahmedabad', 'sabarmati']
      },
      {
        id: 'tr-102',
        train_number: 'MAHSR-102',
        name: 'Shinkansen Bullet Swift-102',
        type: 'E5 Shinkansen Non-Stop',
        max_speed_kmh: 350,
        operating_speed_kmh: 320,
        total_coaches: 8,
        rating: 5.0,
        fare_base_standard: 1800,
        fare_base_executive: 3450,
        stops: ['bkc', 'surat', 'ahmedabad']
      },
      {
        id: 'tr-304',
        train_number: 'MAHSR-304',
        name: 'Gujarat Vande HSR-304',
        type: 'E5 High Speed Corridor',
        max_speed_kmh: 320,
        operating_speed_kmh: 300,
        total_coaches: 8,
        rating: 4.8,
        fare_base_standard: 1400,
        fare_base_executive: 2800,
        stops: ['bkc', 'vapi', 'surat', 'bharuch', 'vadodara', 'anand', 'ahmedabad']
      },
      {
        id: 'tr-402',
        train_number: 'MAHSR-402',
        name: 'Sabarmati Rapid-402',
        type: 'E5 Shinkansen Return',
        max_speed_kmh: 350,
        operating_speed_kmh: 320,
        total_coaches: 8,
        rating: 4.9,
        fare_base_standard: 1550,
        fare_base_executive: 3100,
        stops: ['ahmedabad', 'vadodara', 'surat', 'bkc']
      }
    ];

    // 3. Schedules
    this.inMemoryStore.schedules = [
      // tr-201 (06:00 Mumbai -> 08:15 Ahmedabad, 2h 15m)
      { train_id: 'tr-201', station_id: 'bkc', stop_order: 1, arrival: '06:00', departure: '06:05', platform: 2 },
      { train_id: 'tr-201', station_id: 'surat', stop_order: 2, arrival: '07:05', departure: '07:08', platform: 1 },
      { train_id: 'tr-201', station_id: 'vadodara', stop_order: 3, arrival: '07:44', departure: '07:47', platform: 3 },
      { train_id: 'tr-201', station_id: 'ahmedabad', stop_order: 4, arrival: '08:12', departure: '08:15', platform: 4 },
      { train_id: 'tr-201', station_id: 'sabarmati', stop_order: 5, arrival: '08:22', departure: '08:25', platform: 2 },

      // tr-102 (07:30 Mumbai -> 09:28 Ahmedabad, 1h 58m superfast)
      { train_id: 'tr-102', station_id: 'bkc', stop_order: 1, arrival: '07:30', departure: '07:35', platform: 1 },
      { train_id: 'tr-102', station_id: 'surat', stop_order: 2, arrival: '08:32', departure: '08:34', platform: 2 },
      { train_id: 'tr-102', station_id: 'ahmedabad', stop_order: 3, arrival: '09:28', departure: '09:32', platform: 2 },

      // tr-304 (09:00 Mumbai -> 11:35 Ahmedabad)
      { train_id: 'tr-304', station_id: 'bkc', stop_order: 1, arrival: '09:00', departure: '09:05', platform: 3 },
      { train_id: 'tr-304', station_id: 'vapi', stop_order: 2, arrival: '09:42', departure: '09:44', platform: 1 },
      { train_id: 'tr-304', station_id: 'surat', stop_order: 3, arrival: '10:10', departure: '10:13', platform: 2 },
      { train_id: 'tr-304', station_id: 'bharuch', stop_order: 4, arrival: '10:33', departure: '10:35', platform: 1 },
      { train_id: 'tr-304', station_id: 'vadodara', stop_order: 5, arrival: '10:55', departure: '10:58', platform: 2 },
      { train_id: 'tr-304', station_id: 'anand', stop_order: 6, arrival: '11:12', departure: '11:14', platform: 1 },
      { train_id: 'tr-304', station_id: 'ahmedabad', stop_order: 7, arrival: '11:35', departure: '11:40', platform: 1 }
    ];

    // 4. Coaches (C1 to C8 for tr-201, tr-102, tr-304)
    this.inMemoryStore.coaches = [];
    this.inMemoryStore.seats = [];

    const trainIds = ['tr-201', 'tr-102', 'tr-304', 'tr-402'];
    trainIds.forEach(tid => {
      for (let c = 1; c <= 8; c++) {
        const coachId = `${tid}-c${c}`;
        const coachNum = `C${c}`;
        const isExec = c <= 2;
        this.inMemoryStore.coaches.push({
          id: coachId,
          train_id: tid,
          coach_number: coachNum,
          coach_class: isExec ? 'EXECUTIVE' : 'STANDARD',
          capacity: isExec ? 32 : 40,
          has_wheelchair_space: c === 1 || c === 4,
          has_luggage_rack: true
        });

        // 8 to 10 rows, columns A, B, C, D
        const rows = isExec ? 8 : 10;
        const cols = ['A', 'B', 'C', 'D'];
        for (let r = 1; r <= rows; r++) {
          cols.forEach(col => {
            const seatNumber = `${r}${col}`;
            const seatId = `${coachId}-${seatNumber}`;
            this.inMemoryStore.seats.push({
              id: seatId,
              coach_id: coachId,
              train_id: tid,
              coach_number: coachNum,
              seat_number: seatNumber,
              row_number: r,
              column_letter: col,
              is_window: col === 'A' || col === 'D',
              is_aisle: col === 'B' || col === 'C',
              is_accessible: r === 1 && (col === 'A' || col === 'B'),
              price_multiplier: isExec ? 1.5 : 1.0
            });
          });
        }
      }
    });

    // 5. Default Platforms
    this.inMemoryStore.platforms = [
      { station_id: 'bkc', platform_no: 2, gate: 'G-04 (Concourse B)', boarding_time: '15 mins prior', status: 'ACTIVE' },
      { station_id: 'bkc', platform_no: 1, gate: 'G-01 (Concourse A)', boarding_time: '15 mins prior', status: 'ACTIVE' },
      { station_id: 'surat', platform_no: 1, gate: 'S-01 (Diamond Gate)', boarding_time: '10 mins prior', status: 'ACTIVE' },
      { station_id: 'surat', platform_no: 2, gate: 'S-02', boarding_time: '10 mins prior', status: 'ACTIVE' },
      { station_id: 'vadodara', platform_no: 3, gate: 'V-04 (Palace Gate)', boarding_time: '10 mins prior', status: 'ACTIVE' },
      { station_id: 'ahmedabad', platform_no: 4, gate: 'A-05 (Sabarmati Concourse)', boarding_time: '15 mins prior', status: 'ACTIVE' }
    ];

    // 6. Live Telemetry
    this.inMemoryStore.train_status.set('tr-201', {
      train_id: 'tr-201',
      current_station_id: 'bkc',
      next_station_id: 'surat',
      current_speed: 295,
      delay_minutes: 0,
      status: 'ON_TIME',
      distance_covered_km: 142.5,
      total_distance_km: 508.17,
      progress_pct: 28,
      lat: 20.1234,
      lng: 72.8543,
      platform_no: 2,
      gate: 'G-04 (Concourse B)',
      eta_next_station: '18 mins',
      last_updated: new Date().toISOString()
    });

    // 7. Demo User
    this.inMemoryStore.users = [
      {
        id: 'usr-101',
        full_name: 'Aarav Sharma',
        email: 'passenger@mahsr.gov.in',
        phone: '9876543210',
        password_hash: '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // 'password123'
        role: 'PASSENGER'
      }
    ];

    // 8. Demo Seed Booking
    const today = new Date().toISOString().split('T')[0];
    const demoBooking = {
      id: 'bk-1001',
      pnr: 'MAHSR-92817420',
      user_id: 'usr-101',
      passenger_name: 'Aarav Sharma',
      train_id: 'tr-201',
      train_name: 'MAHSR Express-201',
      train_number: 'MAHSR-201',
      from_station_id: 'bkc',
      to_station_id: 'ahmedabad',
      from_station_name: 'Mumbai BKC Terminal',
      to_station_name: 'Ahmedabad Junction HSR',
      journey_date: today,
      departure_time: '06:05 AM',
      arrival_time: '08:15 AM',
      platform_no: 2,
      gate: 'G-04 (Concourse B)',
      coach_number: 'C4',
      seat_numbers: ['4A', '4B'],
      coach_class: 'STANDARD',
      fare_base: 3100,
      fare_tax: 155,
      total_fare: 3255,
      status: 'CONFIRMED',
      payment_status: 'PAID',
      created_at: new Date().toISOString()
    };
    this.inMemoryStore.bookings.push(demoBooking);
    this.inMemoryStore.booking_seats.set(`tr-201-c4-4A_${today}`, { booking_id: 'bk-1001', seat_id: 'tr-201-c4-4A', journey_date: today });
    this.inMemoryStore.booking_seats.set(`tr-201-c4-4B_${today}`, { booking_id: 'bk-1001', seat_id: 'tr-201-c4-4B', journey_date: today });

    console.log('✅ In-memory MAHSR Database populated with 12 stations, 4 bullet trains, coaches, seats & demo booking.');
  }

  getStore() {
    return this.inMemoryStore;
  }
}

const dbManager = new DatabaseManager();
module.exports = dbManager;
