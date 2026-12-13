import { RolesGuard } from '../apps/api/src/common/guards/roles.guard';
import { HttpExceptionFilter } from '../apps/api/src/common/filters/http-exception.filter';

describe('Security Controls & POPIA Compliance', () => {
  test('RolesGuard correctly authorizes role privileges', () => {
    expect(RolesGuard.hasAccess(['customer'], ['customer', 'driver'])).toBe(true);
    expect(RolesGuard.hasAccess(['customer'], ['dispatcher', 'administrator'])).toBe(false);
    expect(RolesGuard.hasAccess(['super_administrator'], ['dispatcher'])).toBe(true); // SuperAdmin override
  });

  test('HttpExceptionFilter sanitizes database connection strings and bearer tokens', () => {
    const rawError = 'Connection failed: postgres://dbuser:supersecretpass@db.internal:5432/swiftmoto with token Bearer eyJhbGciOi...';
    const sanitized = HttpExceptionFilter.sanitize(500, rawError, '/api/v1/orders');

    expect(sanitized.statusCode).toBe(500);
    expect(sanitized.message).not.toContain('supersecretpass');
    expect(sanitized.message).not.toContain('eyJhbGciOi');
    expect(sanitized.message).toContain('postgres://***@');
    expect(sanitized.message).toContain('Bearer [REDACTED]');
  });
});
