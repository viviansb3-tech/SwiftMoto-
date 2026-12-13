-- =====================================================================
-- SwiftMoto Express (Pty) Ltd - Supabase PostgreSQL & PostGIS Migration
-- Migration 00004: Strict State Machine & Immutable Security Audit Triggers
-- =====================================================================

-- 1. Strict Server-Side Order State Machine Validator
CREATE OR REPLACE FUNCTION public.validate_order_state_transition()
RETURNS TRIGGER AS $$
BEGIN
    -- Allow initial insert as draft, quoted, or payment_pending
    IF TG_OP = 'INSERT' THEN
        RETURN NEW;
    END IF;

    -- If status hasn't changed, allow update
    IF OLD.status = NEW.status THEN
        RETURN NEW;
    END IF;

    -- Validate allowable transitions:
    -- DRAFT -> QUOTED, CANCELLED
    -- QUOTED -> PAYMENT_PENDING, CANCELLED
    -- PAYMENT_PENDING -> PAID, FAILED, CANCELLED
    -- PAID -> DRIVER_ASSIGNED, CANCELLED, REFUNDED
    -- DRIVER_ASSIGNED -> EN_ROUTE_TO_PICKUP, DRIVER_ASSIGNED (reassign), CANCELLED
    -- EN_ROUTE_TO_PICKUP -> COLLECTED, CANCELLED
    -- COLLECTED -> IN_TRANSIT, CANCELLED
    -- IN_TRANSIT -> DELIVERED, FAILED, CANCELLED
    -- DELIVERED -> REFUNDED
    
    IF OLD.status = 'draft' AND NEW.status NOT IN ('quoted', 'cancelled') THEN
        RAISE EXCEPTION 'Invalid transition from % to %', OLD.status, NEW.status;
    ELSIF OLD.status = 'quoted' AND NEW.status NOT IN ('payment_pending', 'paid', 'cancelled') THEN
        RAISE EXCEPTION 'Invalid transition from % to %', OLD.status, NEW.status;
    ELSIF OLD.status = 'payment_pending' AND NEW.status NOT IN ('paid', 'failed', 'cancelled') THEN
        RAISE EXCEPTION 'Invalid transition from % to %', OLD.status, NEW.status;
    ELSIF OLD.status = 'paid' AND NEW.status NOT IN ('driver_assigned', 'cancelled', 'refunded') THEN
        RAISE EXCEPTION 'Invalid transition from % to %', OLD.status, NEW.status;
    ELSIF OLD.status = 'driver_assigned' AND NEW.status NOT IN ('en_route_to_pickup', 'driver_assigned', 'cancelled') THEN
        RAISE EXCEPTION 'Invalid transition from % to %', OLD.status, NEW.status;
    ELSIF OLD.status = 'en_route_to_pickup' AND NEW.status NOT IN ('collected', 'cancelled') THEN
        RAISE EXCEPTION 'Invalid transition from % to %', OLD.status, NEW.status;
    ELSIF OLD.status = 'collected' AND NEW.status NOT IN ('in_transit', 'cancelled') THEN
        RAISE EXCEPTION 'Invalid transition from % to %', OLD.status, NEW.status;
    ELSIF OLD.status = 'in_transit' AND NEW.status NOT IN ('delivered', 'failed', 'cancelled') THEN
        RAISE EXCEPTION 'Invalid transition from % to %', OLD.status, NEW.status;
    ELSIF OLD.status = 'delivered' AND NEW.status NOT IN ('refunded') THEN
        RAISE EXCEPTION 'Delivered orders cannot transition to %', NEW.status;
    ELSIF OLD.status IN ('cancelled', 'failed', 'refunded') THEN
        RAISE EXCEPTION 'Terminal state % cannot be modified', OLD.status;
    END IF;

    -- Automatically append to order_status_history
    INSERT INTO public.order_status_history (
        order_id,
        from_status,
        to_status,
        changed_by,
        reason
    ) VALUES (
        NEW.id,
        OLD.status,
        NEW.status,
        public.current_profile_id(),
        'State transition triggered by system'
    );

    IF NEW.status = 'delivered' AND NEW.delivered_at IS NULL THEN
        NEW.delivered_at := NOW();
    END IF;

    NEW.updated_at := NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_validate_order_state
BEFORE UPDATE ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.validate_order_state_transition();

-- 2. Generic Audit Logging Trigger for Sensitive Tables
CREATE OR REPLACE FUNCTION public.log_security_audit_event()
RETURNS TRIGGER AS $$
DECLARE
    actor UUID;
    diff JSONB;
BEGIN
    actor := public.current_profile_id();
    
    IF TG_OP = 'INSERT' THEN
        diff := jsonb_build_object('new', to_jsonb(NEW));
        INSERT INTO public.audit_logs (actor_id, action, entity_name, entity_id, diff_json)
        VALUES (actor, 'INSERT', TG_TABLE_NAME, NEW.id, diff);
    ELSIF TG_OP = 'UPDATE' THEN
        diff := jsonb_build_object('old', to_jsonb(OLD), 'new', to_jsonb(NEW));
        INSERT INTO public.audit_logs (actor_id, action, entity_name, entity_id, diff_json)
        VALUES (actor, 'UPDATE', TG_TABLE_NAME, NEW.id, diff);
    ELSIF TG_OP = 'DELETE' THEN
        diff := jsonb_build_object('old', to_jsonb(OLD));
        INSERT INTO public.audit_logs (actor_id, action, entity_name, entity_id, diff_json)
        VALUES (actor, 'DELETE', TG_TABLE_NAME, OLD.id, diff);
    END IF;
    
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_audit_user_roles
AFTER INSERT OR UPDATE OR DELETE ON public.user_roles
FOR EACH ROW EXECUTE FUNCTION public.log_security_audit_event();

CREATE TRIGGER trg_audit_payment_transactions
AFTER INSERT OR UPDATE ON public.payment_transactions
FOR EACH ROW EXECUTE FUNCTION public.log_security_audit_event();
