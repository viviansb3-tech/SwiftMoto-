-- =====================================================================
-- SwiftMoto Express (Pty) Ltd - Supabase PostgreSQL & PostGIS Migration
-- Migration 00002: Granular Row-Level Security (RLS) Policies
-- =====================================================================

-- 1. Helper Functions for RBAC RLS Evaluation
CREATE OR REPLACE FUNCTION public.current_profile_id()
RETURNS UUID AS $$
    SELECT id FROM public.profiles WHERE auth_user_id = auth.uid() LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.has_role(required_role user_role_type)
RETURNS BOOLEAN AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.user_roles ur
        JOIN public.profiles p ON ur.user_id = p.id
        WHERE p.auth_user_id = auth.uid() AND ur.role = required_role
    );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_admin_or_super()
RETURNS BOOLEAN AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.user_roles ur
        JOIN public.profiles p ON ur.user_id = p.id
        WHERE p.auth_user_id = auth.uid() 
        AND ur.role IN ('administrator', 'super_administrator')
    );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_dispatcher_or_ops()
RETURNS BOOLEAN AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.user_roles ur
        JOIN public.profiles p ON ur.user_id = p.id
        WHERE p.auth_user_id = auth.uid() 
        AND ur.role IN ('dispatcher', 'operations_manager', 'administrator', 'super_administrator')
    );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_driver()
RETURNS BOOLEAN AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.user_roles ur
        JOIN public.profiles p ON ur.user_id = p.id
        WHERE p.auth_user_id = auth.uid() AND ur.role = 'driver'
    );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_org_member(target_org_id UUID)
RETURNS BOOLEAN AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.organisation_members om
        JOIN public.profiles p ON om.user_id = p.id
        WHERE p.auth_user_id = auth.uid() AND om.organisation_id = target_org_id
    );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- =====================================================================
-- 2. ENABLE ROW-LEVEL SECURITY ON ALL 31 TABLES
-- =====================================================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE organisations ENABLE ROW LEVEL SECURITY;
ALTER TABLE organisation_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE drivers ENABLE ROW LEVEL SECURITY;
ALTER TABLE driver_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE driver_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE motorcycles ENABLE ROW LEVEL SECURITY;
ALTER TABLE motorcycle_maintenance ENABLE ROW LEVEL SECURITY;
ALTER TABLE driver_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE driver_location_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE proof_of_delivery ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE referral_rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_ticket_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE incident_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE privacy_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE data_subject_requests ENABLE ROW LEVEL SECURITY;

-- =====================================================================
-- 3. EXPLICIT GRANULAR POLICIES
-- =====================================================================

-- PROFILES
CREATE POLICY "profiles_select_own_or_admin" ON profiles
    FOR SELECT USING (auth_user_id = auth.uid() OR is_dispatcher_or_ops());

CREATE POLICY "profiles_insert_own" ON profiles
    FOR INSERT WITH CHECK (auth_user_id = auth.uid());

CREATE POLICY "profiles_update_own_or_admin" ON profiles
    FOR UPDATE USING (auth_user_id = auth.uid() OR is_admin_or_super());

-- USER_ROLES
CREATE POLICY "user_roles_select_own_or_admin" ON user_roles
    FOR SELECT USING (user_id = current_profile_id() OR is_admin_or_super());

CREATE POLICY "user_roles_insert_admin_only" ON user_roles
    FOR INSERT WITH CHECK (is_admin_or_super());

CREATE POLICY "user_roles_update_super_admin_only" ON user_roles
    FOR UPDATE USING (has_role('super_administrator'));

CREATE POLICY "user_roles_delete_super_admin_only" ON user_roles
    FOR DELETE USING (has_role('super_administrator'));

-- ORGANISATIONS
CREATE POLICY "org_select_member_or_ops" ON organisations
    FOR SELECT USING (is_org_member(id) OR is_dispatcher_or_ops());

CREATE POLICY "org_insert_authenticated" ON organisations
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "org_update_manager_or_admin" ON organisations
    FOR UPDATE USING (
        (is_org_member(id) AND has_role('business_manager')) OR is_admin_or_super()
    );

-- ADDRESSES
CREATE POLICY "addresses_select_own_or_org" ON addresses
    FOR SELECT USING (
        user_id = current_profile_id() OR 
        (organisation_id IS NOT NULL AND is_org_member(organisation_id)) OR
        is_dispatcher_or_ops()
    );

CREATE POLICY "addresses_insert_own_or_org" ON addresses
    FOR INSERT WITH CHECK (
        user_id = current_profile_id() OR 
        (organisation_id IS NOT NULL AND is_org_member(organisation_id))
    );

CREATE POLICY "addresses_update_own" ON addresses
    FOR UPDATE USING (user_id = current_profile_id());

CREATE POLICY "addresses_delete_own" ON addresses
    FOR DELETE USING (user_id = current_profile_id());

-- SERVICE ZONES
CREATE POLICY "service_zones_public_select" ON service_zones
    FOR SELECT USING (is_active = true OR is_dispatcher_or_ops());

CREATE POLICY "service_zones_manage_admin" ON service_zones
    FOR ALL USING (is_admin_or_super());

-- DELIVERY QUOTES
CREATE POLICY "quotes_select_public_hash" ON delivery_quotes
    FOR SELECT USING (true);

CREATE POLICY "quotes_insert_server_or_auth" ON delivery_quotes
    FOR INSERT WITH CHECK (true);

-- ORDERS
CREATE POLICY "orders_select_authorized" ON orders
    FOR SELECT USING (
        customer_id = current_profile_id() OR
        (organisation_id IS NOT NULL AND is_org_member(organisation_id)) OR
        (current_driver_id IS NOT NULL AND current_driver_id IN (SELECT id FROM drivers WHERE profile_id = current_profile_id())) OR
        is_dispatcher_or_ops()
    );

CREATE POLICY "orders_insert_customer" ON orders
    FOR INSERT WITH CHECK (
        customer_id = current_profile_id() OR 
        (organisation_id IS NOT NULL AND is_org_member(organisation_id)) OR
        is_dispatcher_or_ops()
    );

CREATE POLICY "orders_update_restricted" ON orders
    FOR UPDATE USING (
        is_dispatcher_or_ops() OR
        (current_driver_id IN (SELECT id FROM drivers WHERE profile_id = current_profile_id()))
    );

-- ORDER ITEMS
CREATE POLICY "order_items_select" ON order_items
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM orders o WHERE o.id = order_id AND (
            o.customer_id = current_profile_id() OR
            (o.organisation_id IS NOT NULL AND is_org_member(o.organisation_id)) OR
            o.current_driver_id IN (SELECT id FROM drivers WHERE profile_id = current_profile_id()) OR
            is_dispatcher_or_ops()
        ))
    );

-- DRIVERS
CREATE POLICY "drivers_select_own_or_ops" ON drivers
    FOR SELECT USING (
        profile_id = current_profile_id() OR is_dispatcher_or_ops()
    );

CREATE POLICY "drivers_update_own_or_admin" ON drivers
    FOR UPDATE USING (
        profile_id = current_profile_id() OR is_admin_or_super()
    );

-- DRIVER DOCUMENTS
CREATE POLICY "driver_documents_select_own_or_ops" ON driver_documents
    FOR SELECT USING (
        driver_id IN (SELECT id FROM drivers WHERE profile_id = current_profile_id()) OR
        is_dispatcher_or_ops()
    );

CREATE POLICY "driver_documents_insert_own" ON driver_documents
    FOR INSERT WITH CHECK (
        driver_id IN (SELECT id FROM drivers WHERE profile_id = current_profile_id())
    );

-- DRIVER AVAILABILITY & TELEMETRY
CREATE POLICY "driver_avail_select_ops_or_own" ON driver_availability
    FOR SELECT USING (
        driver_id IN (SELECT id FROM drivers WHERE profile_id = current_profile_id()) OR
        is_dispatcher_or_ops()
    );

CREATE POLICY "driver_avail_update_own" ON driver_availability
    FOR UPDATE USING (
        driver_id IN (SELECT id FROM drivers WHERE profile_id = current_profile_id())
    );

CREATE POLICY "driver_location_events_insert_own" ON driver_location_events
    FOR INSERT WITH CHECK (
        driver_id IN (SELECT id FROM drivers WHERE profile_id = current_profile_id())
    );

CREATE POLICY "driver_location_events_select_active" ON driver_location_events
    FOR SELECT USING (
        is_dispatcher_or_ops() OR
        EXISTS (
            SELECT 1 FROM orders o 
            WHERE o.id = order_id AND o.customer_id = current_profile_id()
        )
    );

-- PROOF OF DELIVERY
CREATE POLICY "pod_select_parties" ON proof_of_delivery
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM orders o WHERE o.id = order_id AND (
            o.customer_id = current_profile_id() OR
            (o.organisation_id IS NOT NULL AND is_org_member(o.organisation_id)) OR
            o.current_driver_id IN (SELECT id FROM drivers WHERE profile_id = current_profile_id()) OR
            is_dispatcher_or_ops()
        ))
    );

CREATE POLICY "pod_insert_assigned_driver" ON proof_of_delivery
    FOR INSERT WITH CHECK (
        EXISTS (SELECT 1 FROM orders o WHERE o.id = order_id AND (
            o.current_driver_id IN (SELECT id FROM drivers WHERE profile_id = current_profile_id()) OR
            is_dispatcher_or_ops()
        ))
    );

-- AUDIT LOGS (IMMUTABLE)
CREATE POLICY "audit_logs_select_admin" ON audit_logs
    FOR SELECT USING (is_admin_or_super());

CREATE POLICY "audit_logs_insert_system" ON audit_logs
    FOR INSERT WITH CHECK (true);

-- No UPDATE or DELETE on audit_logs (Immutable!)
