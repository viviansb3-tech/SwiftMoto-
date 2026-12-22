import { calculateDistanceKm } from '../data/bloemfonteinData';
import { resolveSuburbCoordinates } from './navigation';
import { Order } from '../types';

export interface DriverEtaCalculation {
  distanceKm: number;
  minMinutes: number;
  maxMinutes: number;
}

export function calculateDriverEtaToDestination(
  driverLocation: { lat: number; lng: number } | undefined,
  order: Order
): DriverEtaCalculation {
  const dest = resolveSuburbCoordinates(
    order.status === 'assigned' || order.status === 'rider_en_route_pickup'
      ? order.pickupSuburb
      : order.deliverySuburb
  );

  const distanceKm = driverLocation
    ? calculateDistanceKm(driverLocation.lat, driverLocation.lng, dest.lat, dest.lng)
    : order.distanceKm || 2.0;

  const baseMins = Math.max(2, Math.round(distanceKm * 2.5));
  return {
    distanceKm,
    minMinutes: baseMins,
    maxMinutes: baseMins + 1,
  };
}

export function buildAutomatedDriverMessage(
  driverFullName: string,
  driverLocation: { lat: number; lng: number } | undefined,
  order: Order
): { text: string; eta: DriverEtaCalculation } {
  const cleanName = driverFullName.trim() || 'your SwiftMoto driver';
  const eta = calculateDriverEtaToDestination(driverLocation, order);
  const text = `Hello, how are you? My name is ${cleanName}. I am ${eta.distanceKm} kilometers away, which is a ${eta.minMinutes} to ${eta.maxMinutes}-minute drive to your destination.`;
  return { text, eta };
}
