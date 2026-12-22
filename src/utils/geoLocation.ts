import { BLOEMFONTEIN_CENTER, calculateDistanceKm } from '../data/bloemfonteinData';

export interface IpLocationResult {
  lat: number;
  lng: number;
  city: string;
  ip?: string;
  source: 'ip';
}

export interface RoadRouteResult {
  roadDistanceKm: number;
  durationMinutes: number;
  coordinates: [number, number][];
}

export async function fetchIpLocation(): Promise<IpLocationResult> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    const res = await fetch('https://ipapi.co/json/', { signal: controller.signal });
    clearTimeout(timeoutId);
    if (res.ok) {
      const data = await res.json();
      if (typeof data?.latitude === 'number' && typeof data?.longitude === 'number') {
        return {
          lat: data.latitude,
          lng: data.longitude,
          city: data.city || 'Detected Area',
          ip: data.ip,
          source: 'ip',
        };
      }
    }
  } catch {
    // Graceful fallback when offline or rate-limited
  }

  return {
    lat: BLOEMFONTEIN_CENTER.lat,
    lng: BLOEMFONTEIN_CENTER.lng,
    city: 'Bloemfontein (Default)',
    source: 'ip',
  };
}

export async function fetchRoadRoute(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number }
): Promise<RoadRouteResult> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4500);
    const url = `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      const route = data?.routes?.[0];
      if (route && typeof route.distance === 'number' && route.geometry?.coordinates?.length) {
        const roadDistanceKm = Math.max(0.2, Number((route.distance / 1000).toFixed(1)));
        const durationMinutes = Math.max(1, Math.round(route.duration / 60));
        const coordinates: [number, number][] = route.geometry.coordinates.map(
          ([lng, lat]: [number, number]) => [lat, lng]
        );
        return { roadDistanceKm, durationMinutes, coordinates };
      }
    }
  } catch {
    // Offline / fallback to Haversine road estimate
  }

  const fallbackKm = calculateDistanceKm(from.lat, from.lng, to.lat, to.lng);
  return {
    roadDistanceKm: fallbackKm,
    durationMinutes: Math.max(2, Math.round(fallbackKm * 2.4)),
    coordinates: [
      [from.lat, from.lng],
      [to.lat, to.lng],
    ],
  };
}

export function estimateEtaFromSpeed(roadDistanceKm: number, speedKmh: number): number {
  const effectiveSpeed = Math.max(18, Math.min(90, speedKmh || 38));
  return Math.max(1, Math.round((roadDistanceKm / effectiveSpeed) * 60));
}
