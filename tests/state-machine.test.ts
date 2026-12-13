import { OrderStateMachineService } from '../apps/api/src/modules/orders/order-state-machine.service';

describe('OrderStateMachineService — Strict State Guard', () => {
  const service = new OrderStateMachineService();

  test('allows valid progressive state journey', () => {
    expect(service.canTransition('draft', 'quoted', 'customer').allowed).toBe(true);
    expect(service.canTransition('quoted', 'payment_pending', 'customer').allowed).toBe(true);
    expect(service.canTransition('payment_pending', 'paid', 'system').allowed).toBe(true);
    expect(service.canTransition('paid', 'driver_assigned', 'dispatcher').allowed).toBe(true);
    expect(service.canTransition('driver_assigned', 'en_route_to_pickup', 'driver').allowed).toBe(true);
    expect(service.canTransition('en_route_to_pickup', 'collected', 'driver').allowed).toBe(true);
    expect(service.canTransition('collected', 'in_transit', 'driver').allowed).toBe(true);
    expect(service.canTransition('in_transit', 'delivered', 'driver').allowed).toBe(true);
  });

  test('rejects unauthorized role transitions', () => {
    // Driver cannot arbitrarily mark order as paid or refunded
    const result = service.canTransition('payment_pending', 'paid', 'driver');
    expect(result.allowed).toBe(false);
    expect(result.error).toContain('Unauthorized');
  });

  test('rejects illegal leap transitions', () => {
    // Cannot skip directly from draft to delivered
    const result = service.canTransition('draft', 'delivered', 'super_administrator');
    expect(result.allowed).toBe(false);
    expect(result.error).toContain('Invalid state transition');
  });

  test('rejects transitions on terminal states', () => {
    // Cannot alter delivered order unless refunding
    const result = service.canTransition('delivered', 'in_transit', 'dispatcher');
    expect(result.allowed).toBe(false);
  });
});
