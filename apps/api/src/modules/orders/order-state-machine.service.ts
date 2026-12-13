export type OrderState =
  | 'draft'
  | 'quoted'
  | 'payment_pending'
  | 'paid'
  | 'driver_assigned'
  | 'en_route_to_pickup'
  | 'collected'
  | 'in_transit'
  | 'delivered'
  | 'cancelled'
  | 'failed'
  | 'refunded';

export interface TransitionRequest {
  orderId: string;
  currentStatus: OrderState;
  targetStatus: OrderState;
  actorId: string;
  actorRole: string;
  reason?: string;
}

export interface TransitionResult {
  allowed: boolean;
  error?: string;
  timestamp: string;
}

export class OrderStateMachineService {
  /**
   * Deterministic State Transition Matrix
   */
  private readonly transitions: Record<OrderState, OrderState[]> = {
    draft: ['quoted', 'cancelled'],
    quoted: ['payment_pending', 'paid', 'cancelled'],
    payment_pending: ['paid', 'failed', 'cancelled'],
    paid: ['driver_assigned', 'cancelled', 'refunded'],
    driver_assigned: ['en_route_to_pickup', 'driver_assigned', 'cancelled'],
    en_route_to_pickup: ['collected', 'cancelled'],
    collected: ['in_transit', 'cancelled'],
    in_transit: ['delivered', 'failed', 'cancelled'],
    delivered: ['refunded'],
    cancelled: [],
    failed: ['payment_pending'], // Retry payment
    refunded: [],
  };

  /**
   * RBAC State Transition Permissions Matrix
   */
  private readonly rolePermissions: Record<OrderState, string[]> = {
    draft: ['customer', 'business_staff', 'business_manager', 'dispatcher', 'operations_manager', 'administrator', 'super_administrator'],
    quoted: ['customer', 'business_staff', 'business_manager', 'dispatcher', 'operations_manager', 'administrator', 'super_administrator'],
    payment_pending: ['customer', 'business_staff', 'business_manager', 'system'],
    paid: ['system', 'dispatcher', 'operations_manager', 'administrator', 'super_administrator'],
    driver_assigned: ['dispatcher', 'operations_manager', 'administrator', 'super_administrator', 'system'],
    en_route_to_pickup: ['driver', 'dispatcher', 'operations_manager', 'administrator', 'super_administrator'],
    collected: ['driver', 'dispatcher', 'operations_manager', 'administrator', 'super_administrator'],
    in_transit: ['driver', 'dispatcher', 'operations_manager', 'administrator', 'super_administrator'],
    delivered: ['driver', 'dispatcher', 'operations_manager', 'administrator', 'super_administrator'],
    cancelled: ['customer', 'business_manager', 'dispatcher', 'operations_manager', 'administrator', 'super_administrator'],
    failed: ['system', 'dispatcher', 'operations_manager'],
    refunded: ['operations_manager', 'administrator', 'super_administrator'],
  };

  public canTransition(currentStatus: OrderState, targetStatus: OrderState, actorRole: string): TransitionResult {
    // 1. Check if transition is valid in state graph
    const allowedTargets = this.transitions[currentStatus] || [];
    if (!allowedTargets.includes(targetStatus)) {
      return {
        allowed: false,
        error: `Invalid state transition: Cannot jump directly from '${currentStatus}' to '${targetStatus}'.`,
        timestamp: new Date().toISOString(),
      };
    }

    // 2. Check if actor role has authorization to execute transition
    const authorizedRoles = this.rolePermissions[targetStatus] || [];
    if (!authorizedRoles.includes(actorRole)) {
      return {
        allowed: false,
        error: `Unauthorized: Role '${actorRole}' is not permitted to transition order to '${targetStatus}'.`,
        timestamp: new Date().toISOString(),
      };
    }

    return {
      allowed: true,
      timestamp: new Date().toISOString(),
    };
  }
}
