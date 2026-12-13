export type UserRole =
  | 'customer'
  | 'driver'
  | 'business_staff'
  | 'business_manager'
  | 'dispatcher'
  | 'operations_manager'
  | 'administrator'
  | 'super_administrator';

export class RolesGuard {
  public static hasAccess(userRoles: UserRole[], requiredRoles: UserRole[]): boolean {
    if (!requiredRoles || requiredRoles.length === 0) return true;
    if (userRoles.includes('super_administrator')) return true; // SuperAdmin override
    return requiredRoles.some((role) => userRoles.includes(role));
  }
}
