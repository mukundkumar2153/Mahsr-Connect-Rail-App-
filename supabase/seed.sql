-- ====================================================================
-- MAHSR Connect Seed Data
-- Mumbai-Ahmedabad High-Speed Rail Corridor
-- Total Distance: 508.17 km | Design Speed: 350 km/h | Operating: 320 km/h
-- ====================================================================

-- 1. SEED STATIONS
INSERT INTO stations (id, name, code, city, state, distance_from_origin_km, has_undersea_tunnel, latitude, longitude, platforms_count) VALUES
('bkc', 'Mumbai BKC Terminal', 'BKC', 'Mumbai', 'Maharashtra', 0.0, TRUE, 19.0657, 72.8687, 6),
('thane', 'Thane HSR', 'THN', 'Thane', 'Maharashtra', 26.5, FALSE, 19.2183, 72.9781, 4),
('virar', 'Virar HSR', 'VRR', 'Virar', 'Maharashtra', 64.9, FALSE, 19.4682, 72.8021, 4),
('boisar', 'Boisar HSR', 'BSR', 'Boisar', 'Maharashtra', 110.2, FALSE, 19.8036, 72.7538, 4),
('vapi', 'Vapi HSR', 'VPI', 'Vapi', 'Gujarat', 167.3, FALSE, 20.3712, 72.9106, 4),
('bilimora', 'Bilimora HSR', 'BLM', 'Bilimora', 'Gujarat', 211.8, FALSE, 20.7638, 72.9525, 4),
('surat', 'Surat HSR Hub', 'STH', 'Surat', 'Gujarat', 263.8, FALSE, 21.1702, 72.8311, 6),
('bharuch', 'Bharuch HSR', 'BH', 'Bharuch', 'Gujarat', 338.2, FALSE, 21.7051, 72.9959, 4),
('vadodara', 'Vadodara Central HSR', 'BRC', 'Vadodara', 'Gujarat', 409.5, FALSE, 22.3072, 73.1812, 6),
('anand', 'Anand HSR', 'AND', 'Anand', 'Gujarat', 448.1, FALSE, 22.5645, 72.9289, 4),
('ahmedabad', 'Ahmedabad Junction HSR', 'ADI', 'Ahmedabad', 'Gujarat', 503.2, FALSE, 23.0225, 72.5714, 8),
('sabarmati', 'Sabarmati Hub', 'SBT', 'Ahmedabad', 'Gujarat', 508.17, FALSE, 23.0784, 72.5850, 6)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;

-- 2. SEED TRAINS
INSERT INTO trains (id, train_number, name, type, max_speed_kmh, operating_speed_kmh, total_coaches, rating, status) VALUES
('tr-201', 'MAHSR-201', 'MAHSR Express-201', 'E5 Shinkansen Super Express', 350, 320, 8, 4.9, 'ACTIVE'),
('tr-102', 'MAHSR-102', 'Shinkansen Bullet Swift-102', 'E5 Shinkansen Non-Stop', 350, 320, 8, 5.0, 'ACTIVE'),
('tr-304', 'MAHSR-304', 'Gujarat Vande HSR-304', 'E5 High Speed Corridor', 320, 300, 8, 4.8, 'ACTIVE'),
('tr-402', 'MAHSR-402', 'Sabarmati Rapid-402', 'E5 Shinkansen Return', 350, 320, 8, 4.9, 'ACTIVE')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;

-- 3. SEED SCHEDULES (MAHSR Express-201: Mumbai -> Surat -> Vadodara -> Ahmedabad -> Sabarmati)
INSERT INTO schedules (train_id, station_id, stop_order, arrival_time, departure_time, distance_km, platform_no, halt_duration_mins) VALUES
('tr-201', 'bkc', 1, '06:00:00', '06:05:00', 0.0, 2, 5),
('tr-201', 'surat', 2, '07:05:00', '07:08:00', 263.8, 1, 3),
('tr-201', 'vadodara', 3, '07:44:00', '07:47:00', 409.5, 3, 3),
('tr-201', 'ahmedabad', 4, '08:12:00', '08:15:00', 503.2, 4, 3),
('tr-201', 'sabarmati', 5, '08:22:00', '08:25:00', 508.17, 2, 3),

-- MAHSR Bullet Swift-102 (Fast Express: Mumbai BKC -> Ahmedabad direct in 1h 58m)
('tr-102', 'bkc', 1, '07:30:00', '07:35:00', 0.0, 1, 5),
('tr-102', 'surat', 2, '08:32:00', '08:34:00', 263.8, 2, 2),
('tr-102', 'ahmedabad', 3, '09:28:00', '09:32:00', 503.2, 2, 4),

-- Gujarat Vande HSR-304 (All main stops)
('tr-304', 'bkc', 1, '09:00:00', '09:05:00', 0.0, 3, 5),
('tr-304', 'vapi', 2, '09:42:00', '09:44:00', 167.3, 1, 2),
('tr-304', 'surat', 3, '10:10:00', '10:13:00', 263.8, 2, 3),
('tr-304', 'bharuch', 4, '10:33:00', '10:35:00', 338.2, 1, 2),
('tr-304', 'vadodara', 5, '10:55:00', '10:58:00', 409.5, 2, 3),
('tr-304', 'anand', 6, '11:12:00', '11:14:00', 448.1, 1, 2),
('tr-304', 'ahmedabad', 7, '11:35:00', '11:40:00', 503.2, 1, 5)
ON CONFLICT (train_id, stop_order) DO UPDATE SET platform_no = EXCLUDED.platform_no;

-- 4. SEED COACHES (8 Coaches for train MAHSR-201)
-- C1, C2: Executive Class (Gran Class / First Class luxury 2+2)
-- C3, C4, C5, C6, C7, C8: Standard Class (2+2 aerodynamic aerodynamic seating)
INSERT INTO coaches (id, train_id, coach_number, coach_class, capacity, has_wheelchair_space, has_luggage_rack) VALUES
('tr201-c1', 'tr-201', 'C1', 'EXECUTIVE', 32, TRUE, TRUE),
('tr201-c2', 'tr-201', 'C2', 'EXECUTIVE', 32, FALSE, TRUE),
('tr201-c3', 'tr-201', 'C3', 'STANDARD', 40, FALSE, TRUE),
('tr201-c4', 'tr-201', 'C4', 'STANDARD', 40, TRUE, TRUE),
('tr201-c5', 'tr-201', 'C5', 'STANDARD', 40, FALSE, TRUE),
('tr201-c6', 'tr-201', 'C6', 'STANDARD', 40, FALSE, TRUE),
('tr201-c7', 'tr-201', 'C7', 'STANDARD', 40, FALSE, TRUE),
('tr201-c8', 'tr-201', 'C8', 'STANDARD', 40, FALSE, TRUE)
ON CONFLICT (id) DO NOTHING;

-- 5. SEED PLATFORMS FOR MAJOR STATIONS
INSERT INTO platforms (station_id, platform_no, gate, boarding_time, status) VALUES
('bkc', 1, 'Gate G-01 (Concourse A)', '15 mins prior', 'ACTIVE'),
('bkc', 2, 'Gate G-04 (Concourse B)', '15 mins prior', 'ACTIVE'),
('bkc', 3, 'Gate G-08 (VIP Pier)', '15 mins prior', 'ACTIVE'),
('surat', 1, 'Gate S-01 (Diamond Gate)', '10 mins prior', 'ACTIVE'),
('surat', 2, 'Gate S-02', '10 mins prior', 'ACTIVE'),
('vadodara', 2, 'Gate V-03', '10 mins prior', 'ACTIVE'),
('vadodara', 3, 'Gate V-04 (Palace Gate)', '10 mins prior', 'ACTIVE'),
('ahmedabad', 1, 'Gate A-01 (Heritage North)', '15 mins prior', 'ACTIVE'),
('ahmedabad', 2, 'Gate A-02', '15 mins prior', 'ACTIVE'),
('ahmedabad', 4, 'Gate A-05 (Sabarmati Concourse)', '15 mins prior', 'ACTIVE')
ON CONFLICT (station_id, platform_no) DO UPDATE SET gate = EXCLUDED.gate;

-- 6. SEED SEATS (Sample across rows 1 to 8, columns A, B, C, D)
-- We will also generate programmatically in seed.js for complete sets
INSERT INTO seats (id, coach_id, seat_number, row_number, column_letter, is_window, is_aisle, is_accessible, price_multiplier) VALUES
('c1-1a', 'tr201-c1', '1A', 1, 'A', TRUE, FALSE, TRUE, 1.2),
('c1-1b', 'tr201-c1', '1B', 1, 'B', FALSE, TRUE, FALSE, 1.0),
('c1-1c', 'tr201-c1', '1C', 1, 'C', FALSE, TRUE, FALSE, 1.0),
('c1-1d', 'tr201-c1', '1D', 1, 'D', TRUE, FALSE, FALSE, 1.2),
('c1-2a', 'tr201-c1', '2A', 2, 'A', TRUE, FALSE, FALSE, 1.2),
('c1-2b', 'tr201-c1', '2B', 2, 'B', FALSE, TRUE, FALSE, 1.0),
('c1-2c', 'tr201-c1', '2C', 2, 'C', FALSE, TRUE, FALSE, 1.0),
('c1-2d', 'tr201-c1', '2D', 2, 'D', TRUE, FALSE, FALSE, 1.2)
ON CONFLICT (id) DO NOTHING;

-- 7. SEED INITIAL REALTIME TELEMETRY STATUS FOR MAHSR-201
INSERT INTO train_status (train_id, current_station_id, next_station_id, current_speed, delay_minutes, status, distance_covered_km, latitude, longitude) VALUES
('tr-201', 'bkc', 'surat', 285, 0, 'ON_TIME', 142.5, 20.1234, 72.8543),
('tr-102', 'surat', 'ahmedabad', 318, 0, 'ON_TIME', 320.0, 21.6542, 72.9812),
('tr-304', 'vapi', 'surat', 180, 2, 'DELAYED', 190.0, 20.6120, 72.9340)
ON CONFLICT (train_id) DO UPDATE SET current_speed = EXCLUDED.current_speed, updated_at = NOW();

-- 8. SEED DEMO PASSENGER USER
INSERT INTO users (id, full_name, email, phone, password_hash, role) VALUES
('a0000000-0000-0000-0000-000000000001', 'Aarav Sharma', 'passenger@mahsr.gov.in', '+91 9876543210', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQmG6W6W6W6W6W6W6W6W6', 'PASSENGER')
ON CONFLICT (email) DO NOTHING;
