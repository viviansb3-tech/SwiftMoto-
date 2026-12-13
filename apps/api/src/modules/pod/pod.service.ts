import * as crypto from 'crypto';
import { SubmitPodDto, PodVerificationResult } from './dto/pod.dto';

interface OrderOtpRecord {
  orderId: string;
  otpCode: string;
  failedAttempts: number;
  verified: boolean;
  expiresAt: number;
}

export class PodService {
  private otpStore: Map<string, OrderOtpRecord> = new Map();
  private readonly maxGeofenceRadiusMeters = 200.0; // 200m tolerance for residential gates

  /**
   * Generates secure 4-digit doorstep delivery OTP
   */
  public generateDoorstepOtp(orderId: string): string {
    const code = crypto.randomInt(1000, 10000).toString(); // Cryptographic 4-digit OTP
    this.otpStore.set(orderId, {
      orderId,
      otpCode: code,
      failedAttempts: 0,
      verified: false,
      expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24hr validity
    });
    return code;
  }

  /**
   * Verifies doorstep OTP code with brute-force protection
   */
  public verifyDoorstepOtp(orderId: string, enteredOtp: string): { success: boolean; error?: string } {
    const record = this.otpStore.get(orderId);
    if (!record) {
      return { success: false, error: 'OTP record not found for order.' };
    }

    if (record.failedAttempts >= 3) {
      return { success: false, error: 'Too many failed attempts. Dispatcher manual verification required.' };
    }

    if (record.otpCode !== enteredOtp.trim()) {
      record.failedAttempts += 1;
      return {
        success: false,
        error: `Incorrect OTP code. ${3 - record.failedAttempts} attempt(s) remaining.`,
      };
    }

    record.verified = true;
    return { success: true };
  }

  /**
   * Submits Proof of Delivery with Geofence Distance Validation
   */
  public submitProofOfDelivery(dto: SubmitPodDto): PodVerificationResult {
    // Calculate distance between driver's device coordinates and destination pin
    const distanceMeters = this.calculateHaversineMeters(
      dto.driverLat,
      dto.driverLng,
      dto.dropoffLat,
      dto.dropoffLng
    );

    const geofencePassed = distanceMeters <= this.maxGeofenceRadiusMeters;

    // If OTP was provided, verify it
    if (dto.otpCode) {
      const otpCheck = this.verifyDoorstepOtp(dto.orderId, dto.otpCode);
      if (!otpCheck.success) {
        return {
          verified: false,
          error: otpCheck.error,
          geofencePassed,
          distanceToDestinationMeters: Math.round(distanceMeters),
          timestamp: new Date().toISOString(),
        };
      }
    }

    if (!geofencePassed) {
      return {
        verified: false,
        error: `Geofence check failed: Driver device is ${Math.round(distanceMeters)}m from drop-off destination (Max allowable: ${this.maxGeofenceRadiusMeters}m).`,
        geofencePassed: false,
        distanceToDestinationMeters: Math.round(distanceMeters),
        timestamp: new Date().toISOString(),
      };
    }

    return {
      verified: true,
      geofencePassed: true,
      distanceToDestinationMeters: Math.round(distanceMeters),
      timestamp: new Date().toISOString(),
    };
  }

  private calculateHaversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371000; // Earth radius in meters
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
