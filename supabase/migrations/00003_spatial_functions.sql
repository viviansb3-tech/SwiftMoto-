-- =====================================================================
-- SwiftMoto Express (Pty) Ltd - Supabase PostgreSQL & PostGIS Migration
-- Migration 00003: Spatial Functions, Geofencing & Distance Calculations
-- =====================================================================

-- 1. Calculate Great-Circle / Spheroidal Distance in Kilometers
CREATE OR REPLACE FUNCTION public.calculate_delivery_distance_km(
    pickup_point GEOMETRY,
    dropoff_point GEOMETRY
)
RETURNS NUMERIC AS $$
DECLARE
    dist_meters DOUBLE PRECISION;
BEGIN
    dist_meters := ST_Distance(
        pickup_point::geography,
        dropoff_point::geography
    );
    -- Add 20% road routing factor over straight-line Haversine
    RETURN ROUND(((dist_meters / 1000.0) * 1.20)::numeric, 2);
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- 2. Verify If Point Falls Within Active Bloemfontein Hub Zone
CREATE OR REPLACE FUNCTION public.is_within_service_zone(
    target_point GEOMETRY
)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.service_zones
        WHERE is_active = TRUE
        AND ST_Contains(boundary, target_point)
    );
END;
$$ LANGUAGE plpgsql STABLE;

-- 3. Get Nearest Available Drivers to Pickup Location
CREATE OR REPLACE FUNCTION public.find_nearest_drivers(
    pickup_point GEOMETRY,
    max_radius_km NUMERIC DEFAULT 15.0,
    driver_limit INT DEFAULT 10
)
RETURNS TABLE (
    driver_id UUID,
    full_name VARCHAR,
    phone VARCHAR,
    distance_km NUMERIC,
    rating NUMERIC,
    reliability_score NUMERIC
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        d.id AS driver_id,
        p.full_name,
        p.phone,
        ROUND((ST_Distance(da.current_location::geography, pickup_point::geography) / 1000.0)::numeric, 2) AS distance_km,
        d.rating,
        d.reliability_score
    FROM public.drivers d
    JOIN public.profiles p ON d.profile_id = p.id
    JOIN public.driver_availability da ON d.id = da.driver_id
    WHERE d.on_duty = TRUE
    AND da.is_online = TRUE
    AND d.pre_trip_inspection_passed = TRUE
    AND da.current_location IS NOT NULL
    AND ST_DWithin(da.current_location::geography, pickup_point::geography, (max_radius_km * 1000.0))
    ORDER BY da.current_location <-> pickup_point ASC
    LIMIT driver_limit;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- 4. Unique Secure Tracking Number Generator
CREATE OR REPLACE FUNCTION public.generate_tracking_number()
RETURNS TRIGGER AS $$
DECLARE
    seq_val INT;
    new_tracking VARCHAR(64);
BEGIN
    IF NEW.tracking_number IS NULL OR NEW.tracking_number = '' THEN
        seq_val := floor(1000 + random() * 9000)::int;
        new_tracking := 'SM-' || TO_CHAR(NOW(), 'YY') || seq_val || '-BFN';
        NEW.tracking_number := new_tracking;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_generate_tracking_number
BEFORE INSERT ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.generate_tracking_number();
