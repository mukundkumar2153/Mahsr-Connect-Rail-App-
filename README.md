# MAHSR Connect 🚅
### Integrated Digital Passenger Platform for High-Speed Rail
**Hackathon:** NavUtkarsh x Leo 2026, PS-01  
**Tagline:** *"One Journey. One Platform."*  
**Corridor:** Mumbai (Bandra Kurla Complex) — Ahmedabad High-Speed Rail (508.17 km | E5 Series Shinkansen Platform)

---

## 🌟 Executive Overview
**MAHSR Connect** is an integrated, next-generation digital passenger mobility platform designed specifically for the Mumbai–Ahmedabad High-Speed Rail corridor. Unlike legacy railway ticketing platforms, MAHSR Connect addresses the core architectural bottleneck of double bookings, booking failures during peak Tatkal rushes, and fragmented passenger transit information.

It offers an unbroken 8-step journey progression:
$$\text{Search} \longrightarrow \text{Train} \longrightarrow \text{Seat} \longrightarrow \text{Ticket} \longrightarrow \text{Navigate} \longrightarrow \text{Boarding} \longrightarrow \text{Journey} \longrightarrow \text{Arrive}$$

---

## 🚀 Key Differentiators & Scalability vs. Legacy IRCTC
1. **Zero Double-Bookings Guarantee**:
   - **Redis Atomic Seat Locks (`SET NX EX 300`)**: 5-minute atomic holds on selected seats prevent race conditions between concurrent passengers.
   - **Unique Database Constraint (`UNIQUE(seat_id, journey_date)`)**: Strict relational guarantees that two tickets can never be issued for the same seat on the same train date.
   - **BullMQ Queue Serialization**: Highly congested train coaches are serialized without deadlock exceptions.
   - **Idempotency Keys**: Double-clicking or network retries never generate duplicate charges or tickets.
2. **Virtual Waiting Room & Graceful Rate Limiting**: Excess spikes beyond cluster thresholds enter a FIFO virtual waiting room with estimated countdown instead of generic HTTP 500 error screens.
3. **Real-Time Telemetry & Socket.IO Push**: WebSocket updates every 3 seconds transmitting current velocity (up to 320 km/h), distance covered, next station, and dynamic platform changes.
4. **Smart Indoor Station Wayfinding**: Turn-by-turn indoor wayfinding from Entry Gate, Security X-Ray, Concourse, Escalator, Platform 2 down to Coach C4 and Seat 4B with interactive SVG maps.
5. **AI Travel Assistant ("BulletMitra")**: Context-aware AI companion with answers on Shinkansen technology, the 21 km Thane Creek Undersea Tunnel, luggage limits, and catering.
6. **Accessibility & Multilingual**: Supports English, हिन्दी (Hindi), ગુજરાતી (Gujarati), and मराठी (Marathi), with High Contrast visual mode and Web Speech API audio announcements.

---

## 🏗️ Architecture & Tech Stack

```
MAHSR CONNECT/
├── client/                 # React 18 + Vite + Tailwind CSS + Lucide + i18next + jsPDF
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/     # Header, Navy Sidebar, 8-Step Stepper, Idle Warning
│   │   │   ├── screens/    # 8-Step Flow Screens + Login, My Bookings, Live Status, Fare Guide
│   │   │   └── assistant/  # BulletMitra AI Chatbot
│   │   ├── context/        # AuthContext (15-min idle detector), JourneyContext (Socket.IO)
│   │   └── i18n.js         # Multilingual localization (EN, HI, GU, MR)
│   └── package.json
├── server/                 # Express REST API + Socket.IO WebSockets
│   ├── src/
│   │   ├── config/         # Environment, Supabase PostgreSQL, Upstash Redis
│   │   ├── db/             # PostgreSQL Pool + Relational fallback + Seed engine
│   │   ├── services/       # SeatLockService (Redis 300s), BookingQueue, Telemetry, QR, PDF
│   │   ├── routes/         # Auth, Journey, Booking, Live, Assistant
│   │   └── server.js       # Main server & WebSocket listener
│   └── package.json
├── simulator/              # Real-time Train Telemetry GPS simulator (320 km/h)
├── supabase/               # schema.sql & seed.sql (Pooled port 6543)
├── load-test/              # k6, Artillery, & Automated 1000-VU Benchmark
│   ├── k6-booking-test.js
│   ├── artillery-test.yml
│   ├── run-benchmark.js
│   └── BENCHMARK_REPORT.md
├── start-dev.js            # Monorepo runner (Server + Client concurrently)
└── package.json            # Root scripts
```

---

## ⚡ Quick Start Guide

### Prerequisites
- Node.js (v18+ or v22+)
- npm (v9+)

### 1. Installation
In the project root, install all dependencies:
```bash
npm run install:all
```

### 2. Database & Environment Setup
Copy `.env.example` to `server/.env` (configured to run automatically out-of-the-box with zero mandatory setup):
```bash
# Optional: If connecting to remote Supabase PostgreSQL pooled instance:
DATABASE_URL=postgresql://postgres.[project_ref]:[password]@aws-0-ap-south-1.pooler.supabase.com:6543/postgres
REDIS_URL=rediss://default:[password]@[endpoint]:6379
```
*Note: If remote database or Redis is not provided, the platform automatically launches the embedded in-memory relational store with 100% feature parity!*

### 3. Run the Database Seed
```bash
npm run seed
```
Seeds:
- 12 Stations (Mumbai BKC Terminal, Thane, Virar, Boisar, Vapi, Bilimora, Surat, Bharuch, Vadodara, Anand, Ahmedabad Junction, Sabarmati Hub)
- 4 High-Speed Bullet Trains (MAHSR-201, MAHSR-102, MAHSR-304, MAHSR-402)
- 32 Coaches (C1-C2 Executive Gran Class, C3-C8 Standard Class)
- 1,216 Individually Modeled Seats with live locks.

### 4. Start the Application
```bash
npm run dev
```
- **Frontend App**: `http://localhost:3000`
- **Backend API & WebSockets**: `http://localhost:5000`

---

## 📊 Running Concurrency & Load Tests (1,000 VUs)
To verify high-concurrency seat reservation and confirm **ZERO double bookings**:

1. Ensure server is running (`npm run server`)
2. Run the automated stress benchmark:
```bash
npm run test:load
```
Expected output:
```
================== BENCHMARK RESULTS ==================
Total Requests Processed:     1000
Total Execution Time:         0.62 seconds
Throughput:                   1608 req/sec
Confirmed Unique Bookings:    1
Safely Rejected Contention:   999 (Race conflicts safely averted)
DOUBLE BOOKINGS DETECTED:     0 (TARGET: 0)
Average Latency:              435 ms
95th Percentile Latency:      545 ms
========================================================
🏆 VERIFICATION PASSED: ZERO double bookings. 100% transactional consistency guaranteed.
```

---

## 📱 12 Key Screens Walkthrough
1. **Login**: Password & Login with OTP tabs, Captcha verification (`MAHSR`), "Trust this device" checkbox, and 15-minute idle security timeout.
2. **OTP Verify**: 6-digit individual input boxes with auto-advance and 30s resend timer.
3. **Search Journey**: Dynamic From/To with animated swap, date picker (default today, no past dates), and 508 km interactive route preview.
4. **Select Train**: High-speed train cards with speed (320 km/h), ratings, duration (2h 07m), halts timeline, and fare breakdown.
5. **Book Seat**: 8-coach selector (Executive 2+2 / Standard 2+2), interactive seat map with Redis 5-min atomic locks countdown.
6. **QR Ticket**: Digital e-ticket with high-res scannable turnstile QR code, "Download Ticket (PDF)" via jsPDF, and "Navigate to Station".
7. **Station Navigation**: Turn-by-turn indoor wayfinding from Entry Gate, Baggage X-Ray, Concourse, Escalator, Platform 2 to Coach C4 and Seat 4B, with floor maps and "Reached My Coach" action.
8. **Boarding**: Platform and gate status, coach precision marker (Marker 14), and Smart Flap Gate NFC/QR turnstile simulator with audio cues.
9. **Journey Mode**: Live speedometer gauge (0–320 km/h), Undersea Tunnel alert (Thane Creek 21 km), route progress bar, next station countdown, seat-side catering order, and 5G Wi-Fi pass.
10. **Live Updates**: Passenger alerts feed, timeline, and an interactive **"Simulate Platform Change 2 ➔ 3"** button demonstrating instant WebSocket broadcast to all passenger screens!
11. **Destination Alert / Arrived**: Confetti celebration, carbon savings analytics (-82% CO₂ vs flight), and journey summary receipt.
12. **Extra Pages**:
    - **My Bookings**: Active and past tickets, cancellation with instant refund calculation, and PDF boarding pass export.
    - **Live Status**: Real-time corridor telemetry tracker across all 12 stations.
    - **Fare Guide**: Class comparison table, dynamic tariff estimator, and the required regulatory notice: *"Fares are indicative and subject to final NHSRCL gazette notification"*.
    - **Settings**: Multilingual language switcher (English, Hindi, Gujarati, Marathi) and Accessibility Mode.
    - **Help & Support**: Emergency 139 SOS helpline, Station Master contacts, and FAQs.
    - **BulletMitra AI**: Floating interactive chatbot powered by high-speed rail knowledge base with Web Speech API audio read-out.

---

## 👥 Hackathon Submission
- **Project**: MAHSR Connect
- **Event**: NavUtkarsh x Leo 2026, Problem Statement 01
- **Focus**: Exclusively Mumbai–Ahmedabad High-Speed Rail
- **License**: MIT
