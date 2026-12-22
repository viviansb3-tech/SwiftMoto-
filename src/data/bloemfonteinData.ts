import { BloemSuburb, Driver, Order, BusinessPartner, SupportTicket, CarComfortTier } from '../types';

export const BLOEMFONTEIN_CENTER = {
  lat: -29.1180,
  lng: 26.2180,
  zoom: 13
};

export const BLOEM_SUBURBS: BloemSuburb[] = [
  { id: 'sub-1', name: 'Universitas', lat: -29.1248, lng: 26.1843, zone: 'West', distanceKmFromCenter: 4.2, baseEtaMinutes: 25, isPopular: true },
  { id: 'sub-2', name: 'Langenhoven Park', lat: -29.0985, lng: 26.1558, zone: 'West', distanceKmFromCenter: 6.8, baseEtaMinutes: 30, isPopular: true },
  { id: 'sub-3', name: 'Westdene', lat: -29.1123, lng: 26.2081, zone: 'Central', distanceKmFromCenter: 1.5, baseEtaMinutes: 20, isPopular: true },
  { id: 'sub-4', name: 'Pentagon Park', lat: -29.0764, lng: 26.2302, zone: 'North', distanceKmFromCenter: 5.4, baseEtaMinutes: 28, isPopular: true },
  { id: 'sub-5', name: 'Bayswater', lat: -29.0831, lng: 26.2227, zone: 'North', distanceKmFromCenter: 4.1, baseEtaMinutes: 25, isPopular: true },
  { id: 'sub-6', name: 'Heuwelsig', lat: -29.0856, lng: 26.1812, zone: 'North', distanceKmFromCenter: 5.1, baseEtaMinutes: 27, isPopular: true },
  { id: 'sub-7', name: 'Brandwag', lat: -29.1102, lng: 26.1956, zone: 'Central', distanceKmFromCenter: 2.3, baseEtaMinutes: 20, isPopular: true },
  { id: 'sub-8', name: 'Willows', lat: -29.1219, lng: 26.2098, zone: 'Central', distanceKmFromCenter: 1.2, baseEtaMinutes: 18, isPopular: true },
  { id: 'sub-9', name: 'Central Bloemfontein', lat: -29.1197, lng: 26.2221, zone: 'Central', distanceKmFromCenter: 0.5, baseEtaMinutes: 15, isPopular: true },
  { id: 'sub-10', name: 'Dan Pienaar', lat: -29.0965, lng: 26.2132, zone: 'North', distanceKmFromCenter: 3.2, baseEtaMinutes: 22, isPopular: true },
  { id: 'sub-11', name: 'Fichardt Park', lat: -29.1554, lng: 26.1985, zone: 'South', distanceKmFromCenter: 5.6, baseEtaMinutes: 30, isPopular: false },
  { id: 'sub-12', name: 'Woodland Hills', lat: -29.0435, lng: 26.2120, zone: 'Outer', distanceKmFromCenter: 8.9, baseEtaMinutes: 38, isPopular: false },
  { id: 'sub-13', name: 'Hospital Park', lat: -29.1432, lng: 26.2054, zone: 'South', distanceKmFromCenter: 3.8, baseEtaMinutes: 24, isPopular: false },
  { id: 'sub-14', name: 'Naval Hill Area', lat: -29.1050, lng: 26.2350, zone: 'Central', distanceKmFromCenter: 2.1, baseEtaMinutes: 20, isPopular: false },
];

export function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const directDistance = R * c;
  // Multiply by road tortuosity factor (~1.35x for city streets)
  return Math.max(1.2, Number((directDistance * 1.35).toFixed(1)));
}

export function calculateDeliveryQuote(
  pickupSuburbName: string,
  deliverySuburbName: string,
  packageSize: string = 'small',
  isImmediate: boolean = true
): {
  distanceKm: number;
  basePrice: number;
  sizeFee: number;
  rushFee: number;
  totalZar: number;
  etaMinutes: number;
} {
  const pickup = BLOEM_SUBURBS.find(s => s.name.toLowerCase() === pickupSuburbName.toLowerCase()) || BLOEM_SUBURBS[0];
  const delivery = BLOEM_SUBURBS.find(s => s.name.toLowerCase() === deliverySuburbName.toLowerCase()) || BLOEM_SUBURBS[1];

  const distanceKm = calculateDistanceKm(pickup.lat, pickup.lng, delivery.lat, delivery.lng);
  
  // Base fare: R35 for first 3km, then R8.50/km
  let basePrice = 35;
  if (distanceKm > 3) {
    basePrice += Math.round((distanceKm - 3) * 8.5);
  }

  let sizeFee = 0;
  if (packageSize === 'medium') sizeFee = 15;
  if (packageSize === 'large') sizeFee = 30;

  const rushFee = isImmediate ? 10 : 0;
  const totalZar = basePrice + sizeFee + rushFee;

  // ETA formula: 12 min dispatch/pickup prep + 2.5 min per km
  const etaMinutes = Math.min(55, Math.max(20, Math.round(12 + distanceKm * 2.5)));

  return {
    distanceKm,
    basePrice,
    sizeFee,
    rushFee,
    totalZar,
    etaMinutes
  };
}

export function calculateTaxiFare(
  pickupSuburbName: string,
  deliverySuburbName: string,
  comfortTier: CarComfortTier = 'standard',
  passengerCount: number = 1
): {
  distanceKm: number;
  basePrice: number;
  comfortMultiplier: number;
  comfortSurcharge: number;
  totalZar: number;
  etaMinutes: number;
} {
  const pickup = BLOEM_SUBURBS.find(s => s.name.toLowerCase() === pickupSuburbName.toLowerCase()) || BLOEM_SUBURBS[0];
  const delivery = BLOEM_SUBURBS.find(s => s.name.toLowerCase() === deliverySuburbName.toLowerCase()) || BLOEM_SUBURBS[1];
  const distanceKm = calculateDistanceKm(pickup.lat, pickup.lng, delivery.lat, delivery.lng);

  let basePrice = 35;
  if (distanceKm > 3) {
    basePrice += Math.round((distanceKm - 3) * 9);
  }
  const paxFee = passengerCount > 2 ? (passengerCount - 2) * 10 : 0;
  const comfortMultiplier =
    comfortTier === 'top_rated' ? 1.75 :
    comfortTier === 'comfort' ? 1.35 : 1.0;

  const rawTotal = (basePrice + paxFee) * comfortMultiplier;
  const totalZar = Math.round(rawTotal);
  const comfortSurcharge = totalZar - (basePrice + paxFee);
  const etaMinutes = Math.min(45, Math.max(8, Math.round(5 + distanceKm * 2.4)));

  return {
    distanceKm,
    basePrice: basePrice + paxFee,
    comfortMultiplier,
    comfortSurcharge,
    totalZar,
    etaMinutes,
  };
}

export const INITIAL_DRIVERS: Driver[] = [
  {
    id: 'drv-101',
    name: 'Vivian Khumalo',
    phone: '+27 82 459 1102',
    email: 'vivian.k@swiftmoto.co.za',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    rating: 4.96,
    totalDeliveries: 428,
    onDuty: true,
    currentLocation: { lat: -29.1150, lng: 26.2020 },
    bikeReg: 'FS 482-901',
    bikeModel: 'Toyota Corolla Cross Executive',
    carModel: 'Toyota Corolla Cross Executive (2025)',
    carComfortTier: 'top_rated',
    comfortRating: 4.95,
    gender: 'female',
    womenOnlyMode: true,
    accountBalanceZar: 2450,
    referralCode: 'SWIFT-VIVIAN-101',
    midPickupCancelCount: 0,
    earningsToday: 485,
    earningsWeek: 2650,
    licenseStatus: 'verified',
    preTripInspectionPassed: true,
    batteryLevel: 94,
    accountStatus: 'active',
    flagReports: [],
    declineCount: 0,
    speedKmh: 42,
    reviews: [
      {
        id: 'rev-101',
        reviewerName: 'Thandiwe N.',
        reviewerRole: 'passenger',
        rating: 5,
        comment: 'Very safe, spotless Corolla Cross and smooth driving.',
        timestamp: '2 hours ago',
      },
      {
        id: 'rev-102',
        reviewerName: 'Palesa M.',
        reviewerRole: 'passenger',
        rating: 5,
        comment: 'Loved the Women-Only option, arrived right on time.',
        timestamp: 'Yesterday',
      },
    ],
  },
  {
    id: 'drv-102',
    name: 'Sipho Van Der Merwe',
    phone: '+27 71 839 4920',
    email: 'sipho.v@swiftmoto.co.za',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    rating: 4.88,
    totalDeliveries: 312,
    onDuty: true,
    currentLocation: { lat: -29.0880, lng: 26.2180 },
    bikeReg: 'FS 719-332',
    bikeModel: 'VW Polo Vivo Comfortline',
    carModel: 'VW Polo Vivo Comfortline (2024)',
    carComfortTier: 'comfort',
    comfortRating: 4.7,
    gender: 'male',
    womenOnlyMode: false,
    accountBalanceZar: 1820,
    referralCode: 'SWIFT-SIPHO-102',
    midPickupCancelCount: 0,
    earningsToday: 390,
    earningsWeek: 2180,
    licenseStatus: 'verified',
    preTripInspectionPassed: true,
    batteryLevel: 88,
    accountStatus: 'active',
    flagReports: [],
    declineCount: 0,
    speedKmh: 38,
    reviews: [
      {
        id: 'rev-103',
        reviewerName: 'Johan B.',
        reviewerRole: 'passenger',
        rating: 5,
        comment: 'Polite driver, comfortable AC cabin.',
        timestamp: '3 hours ago',
      },
    ],
  },
  {
    id: 'drv-103',
    name: 'Tshepo Dlamini',
    phone: '+27 83 294 7710',
    email: 'tshepo.d@swiftmoto.co.za',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    rating: 4.92,
    totalDeliveries: 560,
    onDuty: true,
    currentLocation: { lat: -29.1230, lng: 26.1810 },
    bikeReg: 'FS 554-109',
    bikeModel: 'Suzuki Swift GL',
    carModel: 'Suzuki Swift GL (2023)',
    carComfortTier: 'standard',
    comfortRating: 4.4,
    gender: 'male',
    womenOnlyMode: false,
    accountBalanceZar: 3100,
    referralCode: 'SWIFT-TSHEPO-103',
    midPickupCancelCount: 0,
    earningsToday: 540,
    earningsWeek: 3100,
    licenseStatus: 'verified',
    preTripInspectionPassed: true,
    batteryLevel: 91,
    accountStatus: 'active',
    flagReports: [],
    declineCount: 0
  },
  {
    id: 'drv-104',
    name: 'Naledi Molefe',
    phone: '+27 79 112 8844',
    email: 'naledi.m@swiftmoto.co.za',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    rating: 4.94,
    totalDeliveries: 215,
    onDuty: true,
    currentLocation: { lat: -29.1020, lng: 26.1600 },
    bikeReg: 'FS 903-881',
    bikeModel: 'Hyundai i20 Fluid',
    carModel: 'Hyundai i20 Fluid (2024)',
    carComfortTier: 'comfort',
    comfortRating: 4.85,
    gender: 'female',
    womenOnlyMode: false,
    accountBalanceZar: 1450,
    referralCode: 'SWIFT-NALEDI-104',
    midPickupCancelCount: 0,
    earningsToday: 320,
    earningsWeek: 1750,
    licenseStatus: 'verified',
    preTripInspectionPassed: true,
    batteryLevel: 95,
    accountStatus: 'active',
    flagReports: [],
    declineCount: 0
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'SM-8841',
    trackingNumber: 'SM-8841-BFN',
    customerName: 'Lerato Khumalo',
    customerPhone: '+27 84 555 1920',
    customerEmail: 'lerato.k@gmail.com',
    customerRatingAvg: 4.9,
    customerTotalTrips: 24,
    passengerCount: 1,
    passengerGender: 'female',
    hasMaleCompanion: false,
    comfortTierRequested: 'top_rated',
    paidToDriverAccount: false,
    driverProfileApprovedByPassenger: false,
    driverDecision: 'pending',
    pickupOtp: '4821',
    otpVerified: false,
    messages: [],
    pickupAddress: 'Mimosa Mall, 131 Kellner St',
    pickupSuburb: 'Westdene',
    pickupContact: 'Main Entrance Taxi Bay',
    pickupNotes: 'Waiting near main entrance',
    deliveryAddress: '24 Paul Roux Ave',
    deliverySuburb: 'Dan Pienaar',
    recipientName: 'Lerato Khumalo',
    recipientPhone: '+27 84 555 1920',
    deliveryNotes: 'Drop at gate B',
    packageCategory: 'Executive Taxi Ride',
    packageSize: 'small',
    packageDescription: '1 Passenger • Top-Rated Comfort Taxi',
    declaredValueZar: 0,
    serviceType: 'standard',
    isScheduled: false,
    distanceKm: 3.8,
    basePrice: 42,
    serviceFee: 32,
    totalZar: 74,
    paymentMethod: 'card',
    paymentStatus: 'pending',
    status: 'assigned',
    assignedDriverId: 'drv-101',
    assignedDriverName: 'Vivian Khumalo',
    assignedDriverPhone: '+27 82 459 1102',
    riderBikeReg: 'FS 482-901',
    currentLocation: { lat: -29.1040, lng: 26.2110 },
    etaMinutes: 14,
    createdAt: new Date(Date.now() - 22 * 60 * 1000).toISOString()
  },
  {
    id: 'SM-8842',
    trackingNumber: 'SM-8842-BFN',
    customerName: 'Preller Gourmet Burgers',
    customerPhone: '+27 51 436 8800',
    customerEmail: 'orders@prellergourmet.co.za',
    customerRatingAvg: 4.8,
    customerTotalTrips: 87,
    passengerCount: 0,
    driverDecision: 'accepted',
    pickupOtp: '7390',
    otpVerified: true,
    messages: [],
    pickupAddress: 'Preller Square, Graaf Reinet St',
    pickupSuburb: 'Dan Pienaar',
    pickupContact: 'Kitchen Dispatch',
    pickupNotes: '2 x Warm insulated thermal bags',
    deliveryAddress: '78 University Way, Kovsie Res',
    deliverySuburb: 'Universitas',
    recipientName: 'Thabo Molefe',
    recipientPhone: '+27 76 902 4431',
    deliveryNotes: 'Meet at Student Union reception gate',
    packageCategory: 'Hot Meals & Food',
    packageSize: 'medium',
    packageDescription: 'Fresh hot dinner meals & drinks in secure drink holder',
    declaredValueZar: 320,
    serviceType: 'food',
    isScheduled: false,
    distanceKm: 6.2,
    basePrice: 58,
    serviceFee: 15,
    totalZar: 73,
    paymentMethod: 'snapscan',
    paymentStatus: 'paid',
    status: 'collected',
    assignedDriverId: 'drv-103',
    assignedDriverName: 'Tshepo Dlamini',
    assignedDriverPhone: '+27 83 294 7710',
    riderBikeReg: 'FS 554-109',
    currentLocation: { lat: -29.1010, lng: 26.2080 },
    etaMinutes: 22,
    createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString()
  },
  {
    id: 'SM-8839',
    trackingNumber: 'SM-8839-BFN',
    customerName: 'Annelize Van Zyl',
    customerPhone: '+27 82 301 9988',
    customerEmail: 'annelize.vz@outlook.com',
    pickupAddress: 'Waterfront Retail Center',
    pickupSuburb: 'Central Bloemfontein',
    pickupContact: 'Woolworths Click & Collect Desk',
    pickupNotes: 'Bag barcode #WW-55910',
    deliveryAddress: '15 General Dan Pienaar Dr',
    deliverySuburb: 'Pentagon Park',
    recipientName: 'Annelize Van Zyl',
    recipientPhone: '+27 82 301 9988',
    packageCategory: 'Retail Goods',
    packageSize: 'medium',
    packageDescription: 'Retail fashion parcel',
    declaredValueZar: 890,
    serviceType: 'retail',
    isScheduled: false,
    distanceKm: 5.7,
    basePrice: 55,
    serviceFee: 15,
    totalZar: 70,
    paymentMethod: 'instant_eft',
    paymentStatus: 'paid',
    status: 'delivered',
    assignedDriverId: 'drv-102',
    assignedDriverName: 'Sipho Van Der Merwe',
    assignedDriverPhone: '+27 71 839 4920',
    riderBikeReg: 'FS 719-332',
    etaMinutes: 0,
    createdAt: new Date(Date.now() - 95 * 60 * 1000).toISOString(),
    deliveredAt: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
    proofOfDelivery: {
      timestamp: new Date(Date.now() - 40 * 60 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      recipientName: 'Annelize Van Zyl (Signed at door)',
      photoUrl: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=300&auto=format&fit=crop&q=80',
      notes: 'Delivered in pristine condition to recipient personally'
    },
    customerRating: 5,
    customerReview: 'Delivered in 28 minutes from order! Amazing speed and friendly rider.'
  }
];

export const INITIAL_BUSINESS_PARTNERS: BusinessPartner[] = [
  {
    id: 'bp-1',
    companyName: 'Preller Gourmet Burgers',
    contactPerson: 'Jacques De Villiers',
    email: 'jacques@prellergourmet.co.za',
    phone: '+27 51 436 8800',
    sector: 'restaurant',
    tier: 'swift_growth',
    monthlyDeliveries: 240,
    branches: [
      { name: 'Preller Square Branch', address: 'Shop 14, Preller Square, Dan Pienaar', contact: '+27 51 436 8800' },
      { name: 'Mimosa Mall Kiosk', address: 'Food Court, Mimosa Mall, Westdene', contact: '+27 51 436 8801' }
    ],
    accountBalanceZar: 3450
  },
  {
    id: 'bp-2',
    companyName: 'Free State Med Express Pharmacy',
    contactPerson: 'Dr. Nolitha Sithole',
    email: 'rx@fsmedexpress.co.za',
    phone: '+27 51 444 3210',
    sector: 'pharmacy',
    tier: 'enterprise_fleet',
    monthlyDeliveries: 410,
    branches: [
      { name: 'Mediclinic Precinct Dispensary', address: 'Kellner St, Westdene', contact: '+27 51 444 3210' },
      { name: 'Universitas Hospital Branch', address: 'Logeman St, Universitas', contact: '+27 51 444 3215' }
    ],
    accountBalanceZar: 8900
  },
  {
    id: 'bp-3',
    companyName: 'Bloem Boutique Florals',
    contactPerson: 'Clara Du Plessis',
    email: 'clara@bloemboutiqueflowers.co.za',
    phone: '+27 82 990 1144',
    sector: 'retail',
    tier: 'swift_starter',
    monthlyDeliveries: 75,
    branches: [
      { name: 'Langenhoven Park Studio', address: 'Bankovs Blvd, Langenhoven Park', contact: '+27 82 990 1144' }
    ],
    accountBalanceZar: 1200
  }
];

export const INITIAL_TICKETS: SupportTicket[] = [
  {
    id: 'TCK-201',
    orderId: 'SM-8841-BFN',
    userEmail: 'lerato.k@gmail.com',
    userName: 'Lerato Khumalo',
    subject: 'Request gate code pass-through for rider',
    category: 'general',
    status: 'in_progress',
    priority: 'medium',
    createdAt: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
    messages: [
      { sender: 'Lerato Khumalo', text: 'Hi, please tell rider Kagiso the gate pin is #4091.', time: '16:53' },
      { sender: 'SwiftMoto Support (Thando)', text: 'Noted Lerato! We have relayed the PIN directly to Kagiso on his navigation HUD.', time: '16:55', isAdmin: true }
    ]
  },
  {
    id: 'TCK-198',
    orderId: 'SM-8839-BFN',
    userEmail: 'annelize.vz@outlook.com',
    userName: 'Annelize Van Zyl',
    subject: 'Receipt tax invoice request',
    category: 'billing',
    status: 'resolved',
    priority: 'low',
    createdAt: new Date(Date.now() - 180 * 60 * 1000).toISOString(),
    messages: [
      { sender: 'Annelize Van Zyl', text: 'Please email the VAT invoice for company claim.', time: '14:05' },
      { sender: 'SwiftMoto Billing', text: 'Tax invoice INV-8839 has been dispatched to your email address.', time: '14:15', isAdmin: true }
    ]
  }
];

export const FAQ_ITEMS = [
  {
    q: 'What products can SwiftMoto deliver across Bloemfontein?',
    a: 'We deliver pharmacy prescriptions, restaurant meals, grocery runs, retail parcels, urgent legal/corporate documents, lab specimens, and e-commerce orders weighing up to 10kg that fit securely in our weather-sealed motorcycle cargo top-boxes.'
  },
  {
    q: 'How are delivery fees calculated?',
    a: 'Our pricing is completely transparent: a base fee of R35 for the first 3km, plus R8.50 per additional kilometer across Bloemfontein. There are zero hidden surge penalties, and registered business accounts receive volume discounts.'
  },
  {
    q: 'How fast will my package arrive?',
    a: 'For on-demand immediate requests within central Bloemfontein suburbs (Westdene, Universitas, Willows, Brandwag, Dan Pienaar), deliveries are typically completed within 30 to 45 minutes of order placement.'
  },
  {
    q: 'Can customers schedule deliveries in advance?',
    a: 'Yes! You can book same-day or future time slots (e.g. 17:30 after work or 09:00 for office deliveries) with exact rider assignment.'
  },
  {
    q: 'How does live real-time GPS tracking work?',
    a: 'Once your order is confirmed and assigned to a verified rider, you receive a live tracking link with interactive map coordinates, rider ETA countdown, motorcycle registration details, and instant direct call/WhatsApp buttons.'
  },
  {
    q: 'Which Bloemfontein suburbs are currently in the active zone?',
    a: 'We provide comprehensive active coverage for Universitas, Langenhoven Park, Westdene, Pentagon Park, Bayswater, Heuwelsig, Brandwag, Willows, Dan Pienaar, Fichardt Park, Hospital Park, and Central Bloemfontein.'
  },
  {
    q: 'Can confidential medicines and prescriptions be delivered?',
    a: 'Yes. SwiftMoto drivers are trained in sealed tamper-proof handling for pharmacy goods. Deliveries require OTP or recipient ID confirmation upon handover.'
  },
  {
    q: 'How can Bloemfontein restaurants and retailers become partners?',
    a: 'Businesses can sign up for our Business Partner Portal within minutes. Enjoy discounted fixed delivery rates, automated dispatch, monthly invoicing, and priority rider allocation.'
  }
];
