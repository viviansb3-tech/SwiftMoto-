import { DriverRecommendationService, CandidateDriver } from '../apps/api/src/modules/dispatch/driver-recommendation.service';

describe('DriverRecommendationService — Deterministic Scoring Engine', () => {
  const service = new DriverRecommendationService();

  const candidates: CandidateDriver[] = [
    {
      id: 'drv-1',
      name: 'Kagiso Modise',
      phone: '+27 82 459 1102',
      bikeReg: 'FS 8841 GP',
      lat: -29.1100,
      lng: 26.2040,
      onDuty: true,
      activeOrderCount: 0,
      rating: 4.95,
      reliabilityScore: 99.0,
      preTripInspectionPassed: true,
      documentsValid: true,
    },
    {
      id: 'drv-2',
      name: 'Sipho Ndlovu',
      phone: '+27 83 111 2233',
      bikeReg: 'FS 1290 GP',
      lat: -29.1500, // Farther away
      lng: 26.2500,
      onDuty: true,
      activeOrderCount: 1,
      rating: 4.60,
      reliabilityScore: 88.0,
      preTripInspectionPassed: true,
      documentsValid: true,
    },
    {
      id: 'drv-3',
      name: 'Johan Botha',
      phone: '+27 84 999 8888',
      bikeReg: 'FS 5544 GP',
      lat: -29.1105,
      lng: 26.2042,
      onDuty: false, // OFFLINE — Must be disqualified
      activeOrderCount: 0,
      rating: 5.0,
      reliabilityScore: 100.0,
      preTripInspectionPassed: true,
      documentsValid: true,
    },
    {
      id: 'drv-4',
      name: 'Thabo Mokoena',
      phone: '+27 72 333 4444',
      bikeReg: 'FS 9012 GP',
      lat: -29.1105,
      lng: 26.2042,
      onDuty: true,
      activeOrderCount: 0,
      rating: 4.8,
      reliabilityScore: 95.0,
      preTripInspectionPassed: false, // FAILED CHECKLIST — Must be disqualified
      documentsValid: true,
    }
  ];

  test('ranks available, inspected riders and disqualifies ineligible candidates', () => {
    // Pickup at Mimosa Mall (-29.1107, 26.2041)
    const ranked = service.rankDrivers(-29.1107, 26.2041, candidates);

    expect(ranked.length).toBe(2); // drv-3 (offline) and drv-4 (uninspected) disqualified
    expect(ranked[0].driverId).toBe('drv-1'); // Kagiso is closer and has 0 active orders
    expect(ranked[0].totalScore).toBeGreaterThan(ranked[1].totalScore);
    expect(ranked[0].reasonCodes).toContain('PROXIMITY_OPTIMAL');
    expect(ranked[0].reasonCodes).toContain('IDLE_CAPACITY');
  });
});
