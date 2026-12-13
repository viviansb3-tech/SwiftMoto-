-- =====================================================================
-- SwiftMoto Express (Pty) Ltd - Seed Data
-- Bloemfontein Service Zones, Rates & Initial Profiles
-- =====================================================================

-- 1. Service Zones (Bloemfontein Metropolitan Polygons)
INSERT INTO public.service_zones (name, zone_code, boundary, base_price_zar, per_km_rate_zar)
VALUES
(
    'Bloemfontein Central & Westdene',
    'BFN-CBD',
    ST_GeomFromText('POLYGON((26.20 -29.13, 26.24 -29.13, 26.24 -29.10, 26.20 -29.10, 26.20 -29.13))', 4326),
    35.00,
    8.50
),
(
    'Universitas & UFS Campus Corridor',
    'BFN-UNIV',
    ST_GeomFromText('POLYGON((26.17 -29.12, 26.20 -29.12, 26.20 -29.09, 26.17 -29.09, 26.17 -29.12))', 4326),
    35.00,
    8.50
),
(
    'Dan Pienaar & Northern Hills',
    'BFN-NORTH',
    ST_GeomFromText('POLYGON((26.21 -29.09, 26.25 -29.09, 26.25 -29.06, 26.21 -29.06, 26.21 -29.09))', 40.00,
    8.50
),
(
    'Langenhoven Park Suburban Hub',
    'BFN-WEST',
    ST_GeomFromText('POLYGON((26.13 -29.11, 26.17 -29.11, 26.17 -29.08, 26.13 -29.08, 26.13 -29.11))', 40.00,
    9.00
);

-- 2. Demo Profiles
INSERT INTO public.profiles (id, email, phone, full_name, is_verified, mfa_enabled)
VALUES
('a0000000-0000-0000-0000-000000000001', 'admin@swiftmoto.co.za', '+27 51 400 2000', 'SwiftMoto SuperAdmin', TRUE, TRUE),
('a0000000-0000-0000-0000-000000000002', 'dispatch@swiftmoto.co.za', '+27 51 400 2001', 'Operations Controller', TRUE, TRUE),
('a0000000-0000-0000-0000-000000000003', 'kagiso.m@swiftmoto.co.za', '+27 82 459 1102', 'Kagiso Modise', TRUE, TRUE),
('a0000000-0000-0000-0000-000000000004', 'lerato.k@gmail.com', '+27 84 555 1920', 'Lerato Khumalo', TRUE, FALSE)
ON CONFLICT (id) DO NOTHING;

-- 3. Assign User Roles
INSERT INTO public.user_roles (user_id, role)
VALUES
('a0000000-0000-0000-0000-000000000001', 'super_administrator'),
('a0000000-0000-0000-0000-000000000002', 'dispatcher'),
('a0000000-0000-0000-0000-000000000003', 'driver'),
('a0000000-0000-0000-0000-000000000004', 'customer')
ON CONFLICT DO NOTHING;

-- 4. Demo Driver & Motorcycle
INSERT INTO public.drivers (id, profile_id, license_code, rating, reliability_score, on_duty, pre_trip_inspection_passed)
VALUES
('d0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000003', 'Code A', 4.92, 99.4, TRUE, TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.motorcycles (driver_id, registration_number, make, model, year, is_roadworthy)
VALUES
('d0000000-0000-0000-0000-000000000001', 'FS 8841 GP', 'Honda', 'Ace 125', 2024, TRUE)
ON CONFLICT DO NOTHING;

INSERT INTO public.driver_availability (driver_id, is_online, battery_level, current_location)
VALUES
('d0000000-0000-0000-0000-000000000001', TRUE, 94, ST_SetSRID(ST_MakePoint(26.2041, -29.1107), 4326))
ON CONFLICT (driver_id) DO NOTHING;
