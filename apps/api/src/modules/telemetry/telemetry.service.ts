export interface GpsPingDto {
  driverId: string;
  orderId?: string;
  lat: number;
  lng: number;
  speedKmh?: number;
  heading?: number;
  timestamp: string;
}

export interface TelemetryValidationResult {
  valid: boolean;
  spoofingSuspected: boolean;
  reason?: string;
}

export class TelemetryService {
  private readonly maxRealisticMotorcycleSpeedKmh = 135.0; // Bloemfontein urban limit check

  /**
   * Evaluates incoming GPS coordinate against physical velocity limits
   */
  public validateGpsPing(
    currentPing: GpsPingDto,
    lastPing?: { lat: number; lng: number; timestamp: string }
  ): TelemetryValidationResult {
    if (!lastPing) {
      return { valid: true, spoofingSuspected: false };
    }

    const timeDiffSeconds = (new Date(currentPing.timestamp).getTime() - new Date(lastPing.timestamp).getTime()) / 1000;
    if (timeDiffSeconds <= 0) {
      return { valid: false, spoofingSuspected: true, reason: 'Invalid or duplicate timestamp' };
    }

    const distanceKm = this.haversineDistance(lastPing.lat, lastPing.lng, currentPing.lat, currentPing.lng);
    const calculatedSpeedKmh = (distanceKm / (timeDiffSeconds / 3600));

    if (calculatedSpeedKmh > this.maxRealisticMotorcycleSpeedKmh) {
      return {
        valid: false,
        spoofingSuspected: true,
        reason: `Velocity anomaly: Calculated speed ${Math.round(calculatedSpeedKmh)} km/h exceeds maximum safety threshold (${this.maxRealisticMotorcycleSpeedKmh} km/h).`,
      };
    }

    return { valid: true, spoofingSuspected: false };
  }

  private haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371;
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }
}
