import { QuotesService } from '../apps/api/src/modules/quotes/quotes.service.js';
import { OrderStateMachineService } from '../apps/api/src/modules/orders/order-state-machine.service.js';
import { DriverRecommendationService, CandidateDriver } from '../apps/api/src/modules/dispatch/driver-recommendation.service.js';
import { TelemetryService } from '../apps/api/src/modules/telemetry/telemetry.service.js';
import { RolesGuard } from '../apps/api/src/common/guards/roles.guard.js';
import { HttpExceptionFilter } from '../apps/api/src/common/filters/http-exception.filter.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, testName: string) {
  if (condition) {
    console.log(`  ✓ ${testName}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${testName}`);
    failed++;
  }
}

console.log('\n======================================================');
console.log('⚡ SWIFTMOTO EXPRESS ENTERPRISE TEST SUITE (ASVS L2)');
console.log('======================================================\n');

// 1. Quotes & Pricing Engine
console.log('--- 1. Quotes & Pricing Engine ---');
const quotesService = new QuotesService();
const distance = quotesService.calculateDistanceKm(-29.1107, 26.2041, -29.1180, 26.1820);
assert(distance >= 2.0 && distance <= 4.5, `Haversine road distance in range: ${distance} km`);

const quote = quotesService.calculateQuote({
  pickupAddress: 'Mimosa Mall, 131 Kellner St',
  pickupSuburb: 'Westdene',
  pickupLat: -29.1107,
  pickupLng: 26.2041,
  dropoffAddress: '24 Paul Roux Ave',
  dropoffSuburb: 'Universitas',
  dropoffLat: -29.1180,
  dropoffLng: 26.1820,
  packageSize: 'medium',
  isImmediate: true,
});
assert(quote.sizeFeeZar === 15, `Medium package surcharge applied correctly (R15)`);
assert(quote.totalZar >= 50.0, `Calculated total ZAR fare: R${quote.totalZar}`);

const isSigValid = quotesService.verifyQuoteSignature(
  quote.quoteId,
  quote.distanceKm,
  quote.totalZar,
  quote.expiresAt,
  'Westdene',
  'Universitas',
  quote.signatureHash
);
assert(isSigValid, 'HMAC-SHA256 signature verification passed');

const isTampered = quotesService.verifyQuoteSignature(
  quote.quoteId,
  quote.distanceKm,
  9.99, // Tampered price
  quote.expiresAt,
  'Westdene',
  'Universitas',
  quote.signatureHash
);
assert(!isTampered, 'Tampered quotation price correctly rejected by HMAC check');

// 2. Order State Machine
console.log('\n--- 2. Order State Machine Engine ---');
const stateMachine = new OrderStateMachineService();
assert(stateMachine.canTransition('draft', 'quoted', 'customer').allowed, 'DRAFT -> QUOTED allowed');
assert(stateMachine.canTransition('quoted', 'payment_pending', 'customer').allowed, 'QUOTED -> PAYMENT_PENDING allowed');
assert(stateMachine.canTransition('payment_pending', 'paid', 'system').allowed, 'PAYMENT_PENDING -> PAID allowed for system webhook');
assert(stateMachine.canTransition('paid', 'driver_assigned', 'dispatcher').allowed, 'PAID -> DRIVER_ASSIGNED allowed for dispatcher');
assert(stateMachine.canTransition('in_transit', 'delivered', 'driver').allowed, 'IN_TRANSIT -> DELIVERED allowed for assigned driver');
assert(!stateMachine.canTransition('draft', 'delivered', 'super_administrator').allowed, 'Invalid leap DRAFT -> DELIVERED rejected');
assert(!stateMachine.canTransition('payment_pending', 'paid', 'driver').allowed, 'Driver unauthorized to transition payment state');

// 3. Deterministic Driver Recommendation Engine
console.log('\n--- 3. Driver Recommendation Scoring Algorithm ---');
const recommendationService = new DriverRecommendationService();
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
    lat: -29.1500,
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
    onDuty: false, // OFFLINE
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
    preTripInspectionPassed: false, // FAILED CHECKLIST
    documentsValid: true,
  }
];

const ranked = recommendationService.rankDrivers(-29.1107, 26.2041, candidates);
assert(ranked.length === 2, `Disqualified 2 ineligible riders (offline / failed checklist)`);
assert(ranked[0].driverId === 'drv-1', `Top ranked driver is Kagiso Modise (Score: ${ranked[0].totalScore})`);
assert(ranked[0].reasonCodes.includes('PROXIMITY_OPTIMAL'), 'Reason code PROXIMITY_OPTIMAL awarded');
assert(ranked[0].reasonCodes.includes('IDLE_CAPACITY'), 'Reason code IDLE_CAPACITY awarded');

// 4. Telemetry & Velocity Anomaly Checks
console.log('\n--- 4. Telemetry & Anti-Spoofing ---');
const telemetryService = new TelemetryService();
const normalPing = telemetryService.validateGpsPing(
  { driverId: 'drv-1', lat: -29.1120, lng: 26.2050, timestamp: new Date().toISOString() },
  { lat: -29.1107, lng: 26.2041, timestamp: new Date(Date.now() - 30000).toISOString() }
);
assert(normalPing.valid && !normalPing.spoofingSuspected, 'Normal city speed accepted');

const teleportPing = telemetryService.validateGpsPing(
  { driverId: 'drv-1', lat: -29.2000, lng: 26.3500, timestamp: new Date().toISOString() },
  { lat: -29.1107, lng: 26.2041, timestamp: new Date(Date.now() - 5000).toISOString() }
);
assert(!teleportPing.valid && teleportPing.spoofingSuspected, 'Velocity anomaly (> 135 km/h) correctly flagged');

// 5. Security & POPIA Sanitization
console.log('\n--- 5. Security Controls & POPIA ---');
assert(RolesGuard.hasAccess(['customer'], ['customer', 'driver']), 'Customer role access verified');
assert(!RolesGuard.hasAccess(['customer'], ['dispatcher', 'administrator']), 'Customer prohibited from dispatcher console');
assert(RolesGuard.hasAccess(['super_administrator'], ['dispatcher']), 'SuperAdmin override verified');

const rawErr = 'Database failure at postgres://admin:secretPass123@db:5432 with token Bearer eyJhbGci...';
const sanitized = HttpExceptionFilter.sanitize(500, rawErr, '/api/v1/orders');
assert(!sanitized.message.includes('secretPass123'), 'Sanitized database password');
assert(!sanitized.message.includes('eyJhbGci'), 'Sanitized bearer auth token');

console.log('\n======================================================');
console.log(`TOTAL RESULTS: ${passed} PASSED, ${failed} FAILED`);
console.log('======================================================\n');

if (failed > 0) {
  process.exit(1);
}
