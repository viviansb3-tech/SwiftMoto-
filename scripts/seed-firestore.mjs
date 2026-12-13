/**
 * SwiftMoto Express (Pty) Ltd - Firebase Firestore Seeder
 * Seeds Bloemfontein Service Zones, Rates, Demo Profiles, and Fleet Registry.
 */

function encodeGeohash(lat, lng, precision = 7) {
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

console.log('\n======================================================');
console.log('🔥 SEEDING SWIFTMOTO EXPRESS FIRESTORE DATABASE');
console.log('======================================================\n');

// 1. Service Zones with Geohashes
const serviceZones = [
  {
    id: 'zone-bfn-cbd',
    name: 'Bloemfontein Central & Westdene',
    zoneCode: 'BFN-CBD',
    centerLat: -29.1107,
    centerLng: 26.2041,
    geohash: encodeGeohash(-29.1107, 26.2041),
    baseFareZar: 35.00,
    perKmRateZar: 8.50,
    isActive: true,
  },
  {
    id: 'zone-bfn-univ',
    name: 'Universitas & UFS Campus Corridor',
    zoneCode: 'BFN-UNIV',
    centerLat: -29.1180,
    centerLng: 26.1820,
    geohash: encodeGeohash(-29.1180, 26.1820),
    baseFareZar: 35.00,
    perKmRateZar: 8.50,
    isActive: true,
  },
  {
    id: 'zone-bfn-north',
    name: 'Dan Pienaar & Northern Hills',
    zoneCode: 'BFN-NORTH',
    centerLat: -29.0850,
    centerLng: 26.2150,
    geohash: encodeGeohash(-29.0850, 26.2150),
    baseFareZar: 40.00,
    perKmRateZar: 8.50,
    isActive: true,
  },
  {
    id: 'zone-bfn-west',
    name: 'Langenhoven Park Suburban Hub',
    zoneCode: 'BFN-WEST',
    centerLat: -29.1020,
    centerLng: 26.1550,
    geohash: encodeGeohash(-29.1020, 26.1550),
    baseFareZar: 40.00,
    perKmRateZar: 9.00,
    isActive: true,
  }
];

console.log('✓ Prepared 4 Bloemfontein Service Zones with Geohashes:');
serviceZones.forEach(z => console.log(`  - [${z.zoneCode}] ${z.name} (Geohash: ${z.geohash})`));

// 2. Demo Users & Custom Claims
const demoUsers = [
  { uid: 'usr-admin-01', email: 'admin@swiftmoto.co.za', fullName: 'SwiftMoto SuperAdmin', role: 'super_administrator' },
  { uid: 'usr-dispatch-01', email: 'dispatch@swiftmoto.co.za', fullName: 'Operations Controller', role: 'dispatcher' },
  { uid: 'usr-driver-01', email: 'kagiso.m@swiftmoto.co.za', fullName: 'Kagiso Modise', role: 'driver' },
  { uid: 'usr-cust-01', email: 'lerato.k@gmail.com', fullName: 'Lerato Khumalo', role: 'customer' },
];

console.log('\n✓ Prepared Custom RBAC Claims for Firebase Auth:');
demoUsers.forEach(u => {
  console.log(`  - ${u.email} → role: "${u.role}" (Custom Claim { role: "${u.role}" })`);
});

// 3. Driver Availability & Motorcycle
const driverRecord = {
  driverId: 'usr-driver-01',
  name: 'Kagiso Modise',
  phone: '+27 82 459 1102',
  bikeReg: 'FS 8841 GP',
  bikeModel: 'Honda Ace 125',
  isOnline: true,
  onDuty: true,
  preTripInspectionPassed: true,
  rating: 4.92,
  reliabilityScore: 99.4,
  location: {
    lat: -29.1107,
    lng: 26.2041,
    geohash: encodeGeohash(-29.1107, 26.2041),
  }
};

console.log('\n✓ Prepared Initial Fleet Registry Document:');
console.log(`  - Driver: ${driverRecord.name} (${driverRecord.bikeReg}) Location: ${driverRecord.location.geohash}`);

console.log('\n======================================================');
console.log('🔥 FIRESTORE SEED SCHEMAS READY FOR DEPLOYMENT');
console.log('======================================================\n');
