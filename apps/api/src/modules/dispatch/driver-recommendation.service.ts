export interface CandidateDriver {
  id: string;
  name: string;
  phone: string;
  bikeReg: string;
  lat: number;
  lng: number;
  onDuty: boolean;
  activeOrderCount: number;
  rating: number; // 1.0 - 5.0
  reliabilityScore: number; // 0 - 100%
  preTripInspectionPassed: boolean;
  documentsValid: boolean;
}

export interface RecommendationScoredDriver {
  driverId: string;
  driverName: string;
  bikeReg: string;
  distanceToPickupKm: number;
  totalScore: number; // Max 100 pts
  scoreBreakdown: {
    proximityScore: number; // Max 35
    availabilityScore: number; // Max 20
    workloadScore: number; // Max 15
    reliabilityScore: number; // Max 15
    ratingScore: number; // Max 10
    complianceScore: number; // Max 5
  };
  reasonCodes: string[];
  estimatedPickupMins: number;
}

export class DriverRecommendationService {
  /**
   * Deterministic, explainable scoring engine
   */
  public rankDrivers(
    pickupLat: number,
    pickupLng: number,
    candidates: CandidateDriver[]
  ): RecommendationScoredDriver[] {
    const results: RecommendationScoredDriver[] = [];

    for (const d of candidates) {
      // Hard Disqualification Criteria
      if (!d.onDuty) continue;
      if (!d.preTripInspectionPassed) continue;
      if (!d.documentsValid) continue;
      if (d.activeOrderCount >= 3) continue; // Max concurrent order capacity

      const distanceKm = this.calculateHaversine(pickupLat, pickupLng, d.lat, d.lng);
      const reasonCodes: string[] = [];

      // 1. Proximity Score (Max 35 pts) — Closer is higher
      let proximityScore = Math.max(0, 35 - (distanceKm * 2.5));
      proximityScore = Math.round(proximityScore * 10) / 10;
      if (distanceKm <= 3.0) reasonCodes.push('PROXIMITY_OPTIMAL');

      // 2. Availability Score (Max 20 pts)
      const availabilityScore = 20.0;
      reasonCodes.push('SHIFT_ONLINE');

      // 3. Workload Score (Max 15 pts) — 0 active = 15, 1 active = 10, 2 active = 5
      let workloadScore = 15;
      if (d.activeOrderCount === 1) workloadScore = 10;
      if (d.activeOrderCount === 2) workloadScore = 5;
      if (d.activeOrderCount === 0) reasonCodes.push('IDLE_CAPACITY');

      // 4. Historical Reliability Score (Max 15 pts)
      const reliabilityScore = Math.round(((d.reliabilityScore / 100) * 15) * 10) / 10;
      if (d.reliabilityScore >= 95) reasonCodes.push('HIGH_RELIABILITY');

      // 5. Customer Rating Score (Max 10 pts)
      const ratingScore = Math.round(((d.rating / 5.0) * 10) * 10) / 10;
      if (d.rating >= 4.8) reasonCodes.push('TOP_RATED_RIDER');

      // 6. Compliance & Safety Score (Max 5 pts)
      const complianceScore = 5.0;
      reasonCodes.push('DOCUMENTS_VERIFIED');

      const totalScore = Math.round(
        (proximityScore + availabilityScore + workloadScore + reliabilityScore + ratingScore + complianceScore) * 10
      ) / 10;

      const estimatedPickupMins = Math.max(5, Math.round(4 + distanceKm * 2.5));

      results.push({
        driverId: d.id,
        driverName: d.name,
        bikeReg: d.bikeReg,
        distanceToPickupKm: Math.round(distanceKm * 10) / 10,
        totalScore,
        scoreBreakdown: {
          proximityScore,
          availabilityScore,
          workloadScore,
          reliabilityScore,
          ratingScore,
          complianceScore,
        },
        reasonCodes,
        estimatedPickupMins,
      });
    }

    // Sort descending by totalScore
    return results.sort((a, b) => b.totalScore - a.totalScore);
  }

  private calculateHaversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371;
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c * 1.20; // 20% road grid factor
  }
}
