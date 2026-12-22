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
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const directDistance = R * c;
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

  let basePrice = 35;
  if (distanceKm > 3) {
    basePrice += Math.round((distanceKm - 3) * 8.5);
  }

  let sizeFee = 0;
  if (packageSize === 'medium') sizeFee = 15;
  if (packageSize === 'large') sizeFee = 30;

  const rushFee = isImmediate ? 10 : 0;
  const totalZar = basePrice + sizeFee + rushFee;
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

export const INITIAL_DRIVERS: Driver[] = [];
export const INITIAL_ORDERS: Order[] = [];
export const INITIAL_BUSINESS_PARTNERS: BusinessPartner[] = [];
export const INITIAL_TICKETS: SupportTicket[] = [];

export const FAQ_ITEMS = [
  {
    q: 'How does South African ID verification protect SwiftMoto Taxi?',
    a: 'Every passenger and driver must verify a valid 13-digit South African ID linked to their profile. If an account is flagged as a scammer, that SA ID is permanently blacklisted across all emails, phone numbers, and Google logins.'
  },
  {
    q: 'How are taxi fares calculated?',
    a: 'Fares are calculated from road distance, passenger count, and the vehicle comfort tier: Standard (1.0x), Comfort AC (1.35x), and Top-Rated Executive (1.75x).'
  },
  {
    q: 'How does Women-Only Driving Mode work?',
    a: 'Female drivers can enable Women-Only Mode so only female passengers can request them. If a passenger arrives with a male companion, the driver can reject the ride penalty-free or name a custom fare.'
  },
  {
    q: 'How do live IP/GPS tracking and speed-based ETA work?',
    a: 'Before granting GPS permission, the map pinpoints your approximate IP location. Once you allow live GPS, your pinpoint moves with your device and calculates real-time road ETA using OSRM routing and driver speed.'
  }
];
