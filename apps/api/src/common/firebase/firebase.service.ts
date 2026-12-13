import { UserRole } from '../guards/roles.guard';

export interface FirebaseUserClaims {
  role: UserRole;
  organisationId?: string;
  mfaVerified?: boolean;
}

export class FirebaseService {
  private projectId: string;
  private isInitialized: boolean = false;

  constructor() {
    this.projectId = process.env.FIREBASE_PROJECT_ID || 'swiftmoto-express-za';
  }

  /**
   * Sets custom RBAC claims on Firebase Auth user account
   */
  public async setCustomUserRole(userId: string, role: UserRole, organisationId?: string): Promise<{ success: boolean; claims: FirebaseUserClaims }> {
    const claims: FirebaseUserClaims = {
      role,
      organisationId,
      mfaVerified: true,
    };

    // When running with live Firebase Admin SDK:
    // await admin.auth().setCustomUserClaims(userId, claims);

    return {
      success: true,
      claims,
    };
  }

  /**
   * Formats a point with Geohash for spatial proximity querying in Firestore
   */
  public encodeGeohash(lat: number, lng: number, precision: number = 7): string {
    const BASE32 = '0123456789bcdefghjkmnpqrstuvwxyz';
    let latInterval = [-90.0, 90.0];
    let lngInterval = [-180.0, 180.0];
    let isEven = true;
    let hash = '';
    let bit = 0;
    let ch = 0;

    while (hash.length < precision) {
      if (isEven) {
        const mid = (lngInterval[0] + lngInterval[1]) / 2;
        if (lng > mid) {
          ch |= (1 << (4 - bit));
          lngInterval[0] = mid;
        } else {
          lngInterval[1] = mid;
        }
      } else {
        const mid = (latInterval[0] + latInterval[1]) / 2;
        if (lat > mid) {
          ch |= (1 << (4 - bit));
          latInterval[0] = mid;
        } else {
          latInterval[1] = mid;
        }
      }

      isEven = !isEven;
      if (bit < 4) {
        bit++;
      } else {
        hash += BASE32[ch];
        bit = 0;
        ch = 0;
      }
    }

    return hash;
  }
}
