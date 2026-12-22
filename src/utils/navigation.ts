import { BLOEMFONTEIN_CENTER, BLOEM_SUBURBS } from '../data/bloemfonteinData';
import { Order } from '../types';

export interface RouteTarget {
  label: string;
  suburb: string;
  address: string;
  lat: number;
  lng: number;
  wazeUrl: string;
}

export function resolveSuburbCoordinates(suburbName: string): { lat: number; lng: number } {
  const match = BLOEM_SUBURBS.find(
    (s) => s.name.toLowerCase() === suburbName.trim().toLowerCase()
  );
  if (match) {
    return { lat: match.lat, lng: match.lng };
  }
  return { lat: BLOEMFONTEIN_CENTER.lat, lng: BLOEMFONTEIN_CENTER.lng };
}

export function buildWazeUrl(lat: number, lng: number): string {
  const safeLat = Number(lat.toFixed(6));
  const safeLng = Number(lng.toFixed(6));
  return `https://waze.com/ul?ll=${safeLat},${safeLng}&navigate=yes`;
}

export function resolveOrderWazeTargets(order: Order): {
  pickup: RouteTarget;
  dropoff: RouteTarget;
} {
  const pickupCoords = resolveSuburbCoordinates(order.pickupSuburb);
  const dropoffCoords = resolveSuburbCoordinates(order.deliverySuburb);

  return {
    pickup: {
      label: 'Pickup Location',
      suburb: order.pickupSuburb,
      address: order.pickupAddress,
      lat: pickupCoords.lat,
      lng: pickupCoords.lng,
      wazeUrl: buildWazeUrl(pickupCoords.lat, pickupCoords.lng),
    },
    dropoff: {
      label: 'Drop-off Location',
      suburb: order.deliverySuburb,
      address: order.deliveryAddress,
      lat: dropoffCoords.lat,
      lng: dropoffCoords.lng,
      wazeUrl: buildWazeUrl(dropoffCoords.lat, dropoffCoords.lng),
    },
  };
}
