-- =====================================================================
-- SwiftMoto Express (Pty) Ltd - Supabase PostgreSQL & PostGIS Migration
-- Migration 00001: Initial Schema, Core Tables & Spatial Extensions
-- =====================================================================

-- 1. Enable Required Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Custom Enumeration Types
CREATE TYPE user_role_type AS ENUM (
    'customer',
    'driver',
    'business_staff',
    'business_manager',
    'dispatcher',
    'operations_manager',
    'administrator',
    'super_administrator'
);

CREATE TYPE order_status_type AS ENUM (
    'draft',
    'quoted',
    'payment_pending',
    'paid',
    'driver_assigned',
    'en_route_to_pickup',
    'collected',
    'in_transit',
    'delivered',
    'cancelled',
    'failed',
    'refunded'
);

CREATE TYPE package_size_type AS ENUM (
    'small',
    'medium',
    'large'
);

CREATE TYPE delivery_service_type AS ENUM (
    'standard',
    'food',
    'pharmacy',
    'retail',
    'scheduled',
    'business'
);

CREATE TYPE payment_method_type AS ENUM (
    'card',
    'instant_eft',
    'snapscan',
    'cash_on_delivery',
    'business_account'
);

CREATE TYPE payment_status_type AS ENUM (
    'pending',
    'authorized',
    'paid',
    'failed',
    'refunded'
);

CREATE TYPE driver_document_type AS ENUM (
    'driver_license',
    'id_document',
    'police_clearance',
    'proof_of_address',
    'vehicle_registration',
    'roadworthy_certificate'
);

CREATE TYPE incident_severity_type AS ENUM (
    'low',
    'medium',
    'high',
    'critical'
);

CREATE TYPE support_category_type AS ENUM (
    'general',
    'delivery_delay',
    'damaged_item',
    'driver_feedback',
    'billing'
);

CREATE TYPE privacy_consent_type AS ENUM (
    'terms_of_service',
    'privacy_policy',
    'gps_tracking',
    'marketing_sms',
    'marketing_email'
);

CREATE TYPE data_subject_request_type AS ENUM (
    'access',
    'rectification',
    'deletion',
    'portability',
    'objection'
);

-- =====================================================================
-- 3. CORE RELATIONAL TABLES
-- =====================================================================

-- Table 1: Profiles (Linked to auth.users in Supabase)
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_user_id UUID UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(32) NOT NULL,
    full_name VARCHAR(128) NOT NULL,
    avatar_url TEXT,
    is_verified BOOLEAN DEFAULT FALSE,
    mfa_enabled BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table 2: User Roles (RBAC Authorization)
CREATE TABLE IF NOT EXISTS user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    role user_role_type NOT NULL DEFAULT 'customer',
    granted_by UUID REFERENCES profiles(id),
    granted_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, role)
);

-- Table 3: Organisations (B2B Merchants)
CREATE TABLE IF NOT EXISTS organisations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    registration_number VARCHAR(64),
    tax_vat_number VARCHAR(64),
    billing_tier VARCHAR(64) DEFAULT 'pay_as_you_go',
    account_balance_zar NUMERIC(12,2) DEFAULT 0.00,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table 4: Organisation Members
CREATE TABLE IF NOT EXISTS organisation_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    branch_name VARCHAR(128) DEFAULT 'Head Office',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(organisation_id, user_id)
);

-- Table 5: Addresses (Customer & Merchant Location Book)
CREATE TABLE IF NOT EXISTS addresses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    organisation_id UUID REFERENCES organisations(id) ON DELETE CASCADE,
    label VARCHAR(64) NOT NULL,
    street_address TEXT NOT NULL,
    unit_number VARCHAR(32),
    suburb VARCHAR(128) NOT NULL,
    city VARCHAR(64) DEFAULT 'Bloemfontein',
    province VARCHAR(64) DEFAULT 'Free State',
    postal_code VARCHAR(16) DEFAULT '9301',
    location GEOMETRY(Point, 4326) NOT NULL,
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table 6: Service Zones (Bloemfontein PostGIS Geofence Hubs)
CREATE TABLE IF NOT EXISTS service_zones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(128) NOT NULL UNIQUE,
    zone_code VARCHAR(32) NOT NULL UNIQUE,
    boundary GEOMETRY(Polygon, 4326) NOT NULL,
    base_price_zar NUMERIC(8,2) NOT NULL DEFAULT 35.00,
    per_km_rate_zar NUMERIC(8,2) NOT NULL DEFAULT 8.50,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table 7: Delivery Quotes (HMAC-Verifiable Fare Estimates)
CREATE TABLE IF NOT EXISTS delivery_quotes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pickup_address_text TEXT NOT NULL,
    dropoff_address_text TEXT NOT NULL,
    pickup_suburb VARCHAR(128) NOT NULL,
    dropoff_suburb VARCHAR(128) NOT NULL,
    pickup_location GEOMETRY(Point, 4326) NOT NULL,
    dropoff_location GEOMETRY(Point, 4326) NOT NULL,
    distance_km NUMERIC(8,2) NOT NULL,
    package_size package_size_type NOT NULL DEFAULT 'small',
    is_immediate BOOLEAN DEFAULT TRUE,
    base_fare_zar NUMERIC(8,2) NOT NULL,
    size_fee_zar NUMERIC(8,2) NOT NULL DEFAULT 0.00,
    rush_fee_zar NUMERIC(8,2) NOT NULL DEFAULT 0.00,
    total_zar NUMERIC(8,2) NOT NULL,
    eta_minutes INT NOT NULL DEFAULT 30,
    signature_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table 8: Orders (Strict State Machine Root Entity)
CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tracking_number VARCHAR(64) UNIQUE NOT NULL,
    customer_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    organisation_id UUID REFERENCES organisations(id) ON DELETE SET NULL,
    quote_id UUID REFERENCES delivery_quotes(id) ON DELETE RESTRICT,
    service_type delivery_service_type NOT NULL DEFAULT 'standard',
    status order_status_type NOT NULL DEFAULT 'draft',
    current_driver_id UUID,
    
    -- Sender Details
    sender_name VARCHAR(128) NOT NULL,
    sender_phone VARCHAR(32) NOT NULL,
    pickup_address TEXT NOT NULL,
    pickup_suburb VARCHAR(128) NOT NULL,
    pickup_notes TEXT,
    pickup_location GEOMETRY(Point, 4326) NOT NULL,
    
    -- Recipient Details
    recipient_name VARCHAR(128) NOT NULL,
    recipient_phone VARCHAR(32) NOT NULL,
    dropoff_address TEXT NOT NULL,
    dropoff_suburb VARCHAR(128) NOT NULL,
    delivery_notes TEXT,
    dropoff_location GEOMETRY(Point, 4326) NOT NULL,
    
    -- Financials & Timing
    distance_km NUMERIC(8,2) NOT NULL,
    base_price_zar NUMERIC(8,2) NOT NULL,
    service_fee_zar NUMERIC(8,2) NOT NULL DEFAULT 0.00,
    total_zar NUMERIC(8,2) NOT NULL,
    payment_method payment_method_type NOT NULL DEFAULT 'card',
    payment_status payment_status_type NOT NULL DEFAULT 'pending',
    
    is_scheduled BOOLEAN DEFAULT FALSE,
    scheduled_time TIMESTAMPTZ,
    estimated_arrival_minutes INT NOT NULL DEFAULT 35,
    
    delivered_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table 9: Order Items
CREATE TABLE IF NOT EXISTS order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    description TEXT NOT NULL,
    category VARCHAR(64) NOT NULL,
    package_size package_size_type NOT NULL DEFAULT 'small',
    declared_value_zar NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table 10: Order Status History (Audit Trail of State Changes)
CREATE TABLE IF NOT EXISTS order_status_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    from_status order_status_type,
    to_status order_status_type NOT NULL,
    changed_by UUID REFERENCES profiles(id),
    reason TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table 11: Drivers
CREATE TABLE IF NOT EXISTS drivers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
    license_code VARCHAR(32) NOT NULL DEFAULT 'Code A',
    rating NUMERIC(3,2) NOT NULL DEFAULT 5.00,
    reliability_score NUMERIC(5,2) NOT NULL DEFAULT 100.00,
    total_deliveries INT NOT NULL DEFAULT 0,
    earnings_today_zar NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    earnings_week_zar NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    on_duty BOOLEAN DEFAULT FALSE,
    pre_trip_inspection_passed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add foreign key reference back to orders for current_driver_id
ALTER TABLE orders ADD CONSTRAINT fk_orders_driver FOREIGN KEY (current_driver_id) REFERENCES drivers(id) ON DELETE SET NULL;

-- Table 12: Driver Documents (Private S3 Vault Storage)
CREATE TABLE IF NOT EXISTS driver_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    document_type driver_document_type NOT NULL,
    file_bucket_path TEXT NOT NULL,
    expiry_date DATE,
    is_verified BOOLEAN DEFAULT FALSE,
    verified_by UUID REFERENCES profiles(id),
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table 13: Driver Availability
CREATE TABLE IF NOT EXISTS driver_availability (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE UNIQUE,
    is_online BOOLEAN DEFAULT FALSE,
    battery_level INT DEFAULT 100,
    current_location GEOMETRY(Point, 4326),
    last_heartbeat TIMESTAMPTZ DEFAULT NOW()
);

-- Table 14: Motorcycles (Fleet Registry)
CREATE TABLE IF NOT EXISTS motorcycles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    driver_id UUID REFERENCES drivers(id) ON DELETE SET NULL,
    registration_number VARCHAR(32) NOT NULL UNIQUE,
    make VARCHAR(64) NOT NULL DEFAULT 'Honda',
    model VARCHAR(64) NOT NULL DEFAULT 'Ace 125',
    year INT DEFAULT 2024,
    vin_number VARCHAR(64),
    is_roadworthy BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table 15: Motorcycle Maintenance & Daily Checklists
CREATE TABLE IF NOT EXISTS motorcycle_maintenance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    motorcycle_id UUID NOT NULL REFERENCES motorcycles(id) ON DELETE CASCADE,
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    checklist_date DATE DEFAULT CURRENT_DATE,
    helmet_certified BOOLEAN DEFAULT TRUE,
    brakes_responsive BOOLEAN DEFAULT TRUE,
    tyres_passed BOOLEAN DEFAULT TRUE,
    cargo_box_locked BOOLEAN DEFAULT TRUE,
    all_passed BOOLEAN DEFAULT TRUE,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table 16: Driver Assignments (Recommendation Scoring Log)
CREATE TABLE IF NOT EXISTS driver_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    status VARCHAR(32) DEFAULT 'offered', -- offered, accepted, rejected, completed
    recommendation_score NUMERIC(5,2),
    reason_codes TEXT[],
    offered_at TIMESTAMPTZ DEFAULT NOW(),
    responded_at TIMESTAMPTZ
);

-- Table 17: Driver Location Events (High-Frequency GPS Pings)
CREATE TABLE IF NOT EXISTS driver_location_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
    location GEOMETRY(Point, 4326) NOT NULL,
    speed_kmh NUMERIC(5,2) DEFAULT 0.00,
    heading_degrees INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table 18: Payment Transactions
CREATE TABLE IF NOT EXISTS payment_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    provider VARCHAR(64) NOT NULL DEFAULT 'hosted_checkout',
    transaction_ref VARCHAR(128) UNIQUE NOT NULL,
    idempotency_key VARCHAR(128) UNIQUE NOT NULL,
    amount_zar NUMERIC(10,2) NOT NULL,
    status payment_status_type NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table 19: Payment Webhook Events (HMAC Signed)
CREATE TABLE IF NOT EXISTS payment_webhook_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id VARCHAR(128) UNIQUE NOT NULL,
    provider VARCHAR(64) NOT NULL,
    signature VARCHAR(255) NOT NULL,
    payload_hash VARCHAR(255) NOT NULL,
    payload JSONB NOT NULL,
    processed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table 20: Proof of Delivery (Photo & Signature POD)
CREATE TABLE IF NOT EXISTS proof_of_delivery (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE UNIQUE,
    recipient_name VARCHAR(128) NOT NULL,
    signature_url TEXT,
    photo_url TEXT,
    otp_code VARCHAR(8),
    notes TEXT,
    verified_location GEOMETRY(Point, 4326),
    verified_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table 21: Subscriptions (B2B Merchant Plans)
CREATE TABLE IF NOT EXISTS subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
    plan_name VARCHAR(64) NOT NULL,
    monthly_fee_zar NUMERIC(10,2) NOT NULL,
    quota_deliveries INT NOT NULL,
    used_deliveries INT DEFAULT 0,
    start_date DATE NOT NULL,
    renewal_date DATE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table 22: Promotions & Vouchers
CREATE TABLE IF NOT EXISTS promotions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(64) UNIQUE NOT NULL,
    discount_percentage NUMERIC(5,2) DEFAULT 0.00,
    discount_flat_zar NUMERIC(8,2) DEFAULT 0.00,
    valid_from TIMESTAMPTZ DEFAULT NOW(),
    valid_until TIMESTAMPTZ NOT NULL,
    max_uses INT DEFAULT 1000,
    current_uses INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE
);

-- Table 23: Referral Rewards
CREATE TABLE IF NOT EXISTS referral_rewards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    referrer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    referee_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    reward_points INT DEFAULT 100,
    reward_zar NUMERIC(8,2) DEFAULT 20.00,
    status VARCHAR(32) DEFAULT 'credited',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table 24: Customer Reviews
CREATE TABLE IF NOT EXISTS customer_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE UNIQUE,
    customer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    driver_id UUID NOT NULL REFERENCES drivers(id) ON DELETE CASCADE,
    rating INT CHECK (rating >= 1 AND rating <= 5),
    feedback_text TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table 25: Support Tickets
CREATE TABLE IF NOT EXISTS support_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_number VARCHAR(64) UNIQUE NOT NULL,
    order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    category support_category_type NOT NULL DEFAULT 'general',
    subject VARCHAR(255) NOT NULL,
    status VARCHAR(32) DEFAULT 'open', -- open, in_progress, resolved, closed
    priority VARCHAR(32) DEFAULT 'medium', -- low, medium, high, urgent
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table 26: Support Ticket Messages
CREATE TABLE IF NOT EXISTS support_ticket_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_id UUID NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    is_staff BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table 27: Notifications
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    channel VARCHAR(32) NOT NULL DEFAULT 'in_app', -- in_app, sms, email, push
    title VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table 28: Incident Reports
CREATE TABLE IF NOT EXISTS incident_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
    driver_id UUID REFERENCES drivers(id) ON DELETE SET NULL,
    reported_by UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    severity incident_severity_type NOT NULL DEFAULT 'medium',
    description TEXT NOT NULL,
    evidence_urls TEXT[],
    resolution_notes TEXT,
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table 29: Audit Logs (Immutable Security Log)
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    action VARCHAR(128) NOT NULL,
    entity_name VARCHAR(128) NOT NULL,
    entity_id UUID,
    ip_address INET,
    user_agent TEXT,
    diff_json JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table 30: Privacy Consents (POPIA Law Compliance)
CREATE TABLE IF NOT EXISTS privacy_consents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    consent_type privacy_consent_type NOT NULL,
    consented BOOLEAN NOT NULL DEFAULT TRUE,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table 31: Data Subject Requests (POPIA SAR / Deletion)
CREATE TABLE IF NOT EXISTS data_subject_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    request_type data_subject_request_type NOT NULL,
    status VARCHAR(32) DEFAULT 'received', -- received, processing, completed, rejected
    details TEXT,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================================
-- 4. SPATIAL GIST & PERFORMANCE INDEXES
-- =====================================================================

CREATE INDEX IF NOT EXISTS idx_addresses_location ON addresses USING GIST(location);
CREATE INDEX IF NOT EXISTS idx_service_zones_boundary ON service_zones USING GIST(boundary);
CREATE INDEX IF NOT EXISTS idx_orders_pickup_location ON orders USING GIST(pickup_location);
CREATE INDEX IF NOT EXISTS idx_orders_dropoff_location ON orders USING GIST(dropoff_location);
CREATE INDEX IF NOT EXISTS idx_driver_avail_location ON driver_availability USING GIST(current_location);
CREATE INDEX IF NOT EXISTS idx_driver_loc_events ON driver_location_events USING GIST(location);

CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_driver ON orders(current_driver_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON audit_logs(actor_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_user_roles_user ON user_roles(user_id);
