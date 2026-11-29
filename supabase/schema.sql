-- ====================================================================
-- MAHSR Connect (Mumbai-Ahmedabad High-Speed Rail)
-- Database Schema for Supabase / PostgreSQL (Port 6543 pooled connection)
-- ====================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. STATIONS TABLE
CREATE TABLE IF NOT EXISTS stations (
    id VARCHAR(32) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(10) UNIQUE NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(50) NOT NULL,
    distance_from_origin_km NUMERIC(6, 2) NOT NULL DEFAULT 0.0,
    has_undersea_tunnel BOOLEAN DEFAULT FALSE,
    latitude NUMERIC(9, 6),
    longitude NUMERIC(9, 6),
    platforms_count INT DEFAULT 4,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. TRAINS TABLE
CREATE TABLE IF NOT EXISTS trains (
    id VARCHAR(32) PRIMARY KEY,
    train_number VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(50) DEFAULT 'E5 Series Shinkansen',
    max_speed_kmh INT DEFAULT 320,
    operating_speed_kmh INT DEFAULT 300,
    total_coaches INT DEFAULT 8,
    rating NUMERIC(2, 1) DEFAULT 4.9,
    status VARCHAR(20) DEFAULT 'ACTIVE',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. SCHEDULES TABLE
CREATE TABLE IF NOT EXISTS schedules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    train_id VARCHAR(32) REFERENCES trains(id) ON DELETE CASCADE,
    station_id VARCHAR(32) REFERENCES stations(id) ON DELETE CASCADE,
    stop_order INT NOT NULL,
    arrival_time TIME,
    departure_time TIME,
    distance_km NUMERIC(6, 2) NOT NULL,
    platform_no INT DEFAULT 1,
    halt_duration_mins INT DEFAULT 2,
    UNIQUE(train_id, stop_order)
);

-- 4. COACHES TABLE
CREATE TABLE IF NOT EXISTS coaches (
    id VARCHAR(32) PRIMARY KEY,
    train_id VARCHAR(32) REFERENCES trains(id) ON DELETE CASCADE,
    coach_number VARCHAR(10) NOT NULL, -- e.g. C1, C2, C3...
    coach_class VARCHAR(50) NOT NULL, -- 'EXECUTIVE', 'STANDARD'
    capacity INT NOT NULL DEFAULT 40,
    has_wheelchair_space BOOLEAN DEFAULT FALSE,
    has_luggage_rack BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(train_id, coach_number)
);

-- 5. SEATS TABLE
CREATE TABLE IF NOT EXISTS seats (
    id VARCHAR(64) PRIMARY KEY, -- e.g. C1-1A
    coach_id VARCHAR(32) REFERENCES coaches(id) ON DELETE CASCADE,
    seat_number VARCHAR(10) NOT NULL, -- 1A, 1B, 1C, 1D
    row_number INT NOT NULL,
    column_letter VARCHAR(2) NOT NULL,
    is_window BOOLEAN DEFAULT FALSE,
    is_aisle BOOLEAN DEFAULT FALSE,
    is_accessible BOOLEAN DEFAULT FALSE,
    price_multiplier NUMERIC(3, 2) DEFAULT 1.0,
    UNIQUE(coach_id, seat_number)
);

-- 6. USERS TABLE
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone VARCHAR(20) UNIQUE,
    password_hash VARCHAR(255),
    role VARCHAR(20) DEFAULT 'PASSENGER',
    is_verified BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. BOOKINGS TABLE
CREATE TABLE IF NOT EXISTS bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pnr VARCHAR(20) UNIQUE NOT NULL,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    train_id VARCHAR(32) REFERENCES trains(id),
    from_station_id VARCHAR(32) REFERENCES stations(id),
    to_station_id VARCHAR(32) REFERENCES stations(id),
    journey_date DATE NOT NULL,
    departure_time TIME NOT NULL,
    arrival_time TIME NOT NULL,
    coach_number VARCHAR(10) NOT NULL,
    seat_numbers TEXT[] NOT NULL,
    fare_base NUMERIC(10, 2) NOT NULL,
    fare_tax NUMERIC(10, 2) NOT NULL,
    total_fare NUMERIC(10, 2) NOT NULL,
    status VARCHAR(30) DEFAULT 'CONFIRMED', -- 'CONFIRMED', 'CANCELLED', 'COMPLETED'
    payment_status VARCHAR(30) DEFAULT 'PAID',
    idempotency_key VARCHAR(128) UNIQUE,
    qr_code_payload TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. BOOKING_SEATS TABLE (CRITICAL CONCURRENCY TABLE)
-- UNIQUE(seat_id, journey_date) guarantees ZERO double bookings at DB level
CREATE TABLE IF NOT EXISTS booking_seats (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE,
    seat_id VARCHAR(64) NOT NULL,
    journey_date DATE NOT NULL,
    price NUMERIC(10, 2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT unique_seat_journey UNIQUE (seat_id, journey_date)
);

-- 9. TRAIN_STATUS TABLE (Real-time telemetry)
CREATE TABLE IF NOT EXISTS train_status (
    train_id VARCHAR(32) PRIMARY KEY REFERENCES trains(id) ON DELETE CASCADE,
    current_station_id VARCHAR(32) REFERENCES stations(id),
    next_station_id VARCHAR(32) REFERENCES stations(id),
    current_speed INT DEFAULT 0,
    delay_minutes INT DEFAULT 0,
    status VARCHAR(30) DEFAULT 'ON_TIME', -- 'ON_TIME', 'DELAYED', 'BOARDING', 'ARRIVED'
    distance_covered_km NUMERIC(6, 2) DEFAULT 0,
    latitude NUMERIC(9, 6),
    longitude NUMERIC(9, 6),
    estimated_arrival TIMESTAMP WITH TIME ZONE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 10. PLATFORMS & GATES TABLE
CREATE TABLE IF NOT EXISTS platforms (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    station_id VARCHAR(32) REFERENCES stations(id) ON DELETE CASCADE,
    platform_no INT NOT NULL,
    gate VARCHAR(20) NOT NULL,
    boarding_time VARCHAR(20) DEFAULT '15 mins prior',
    status VARCHAR(30) DEFAULT 'ACTIVE',
    UNIQUE(station_id, platform_no)
);

-- 11. NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) DEFAULT 'INFO', -- 'INFO', 'ALERT', 'GATE_CHANGE', 'DELAY'
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ====================================================================
-- PERFORMANCE INDEXES (As specified in requirement)
-- ====================================================================
CREATE INDEX IF NOT EXISTS idx_schedules_from_to ON schedules (train_id, station_id, stop_order);
CREATE INDEX IF NOT EXISTS idx_bookings_journey_date ON bookings (journey_date);
CREATE INDEX IF NOT EXISTS idx_bookings_train_id ON bookings (train_id);
CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON bookings (user_id);
CREATE INDEX IF NOT EXISTS idx_booking_seats_seat_date ON booking_seats (seat_id, journey_date);
CREATE INDEX IF NOT EXISTS idx_train_status_train ON train_status (train_id);
