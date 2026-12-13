import { TelemetryService } from '../apps/api/src/modules/telemetry/telemetry.service';

describe('TelemetryService — Anti-Spoofing & Velocity Validation', () => {
  const service = new TelemetryService();

  test('accepts realistic motorcycle GPS movement', () => {
    const lastPing = {
      lat: -29.1107,
      lng: 26.2041,
      timestamp: new Date(Date.now() - 30000).toISOString(), // 30s ago
    };

    const currentPing = {
      driverId: 'drv-1',
      lat: -29.1125, // ~200m away
      lng: 26.2050,
      timestamp: new Date().toISOString(),
    };

    const result = service.validateGpsPing(currentPing, lastPing);
    expect(result.valid).toBe(true);
    expect(result.spoofingSuspected).toBe(false);
  });

  test('flags impossible velocity anomaly (teleportation/spoofing)', () => {
    const lastPing = {
      lat: -29.1107,
      lng: 26.2041,
      timestamp: new Date(Date.now() - 5000).toISOString(), // 5s ago
    };

    const currentPing = {
      driverId: 'drv-1',
      lat: -29.1900, // ~10km away in 5s = 7,200 km/h!
      lng: 26.3000,
      timestamp: new Date().toISOString(),
    };

    const result = service.validateGpsPing(currentPing, lastPing);
    expect(result.valid).toBe(false);
    expect(result.spoofingSuspected).toBe(true);
    expect(result.reason).toContain('Velocity anomaly');
  });
});
