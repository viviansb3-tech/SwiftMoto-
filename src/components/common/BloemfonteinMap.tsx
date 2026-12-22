import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { BLOEM_SUBURBS, BLOEMFONTEIN_CENTER } from '../../data/bloemfonteinData';
import { Order, Driver, LiveGeoState } from '../../types';

interface BloemfonteinMapProps {
  activeOrder?: Order | null;
  drivers?: Driver[];
  userLocation?: LiveGeoState;
  roadRouteCoords?: [number, number][];
  selectedSuburb?: string | null;
  height?: string;
  showAllSuburbs?: boolean;
  interactive?: boolean;
}

export const BloemfonteinMap: React.FC<BloemfonteinMapProps> = ({
  activeOrder,
  drivers = [],
  userLocation,
  roadRouteCoords,
  selectedSuburb,
  height = '450px',
  showAllSuburbs = true,
  interactive = true
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const fittedOrderIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [BLOEMFONTEIN_CENTER.lat, BLOEMFONTEIN_CENTER.lng],
        zoom: BLOEMFONTEIN_CENTER.zoom,
        zoomControl: interactive,
        dragging: interactive,
        scrollWheelZoom: false,
        touchZoom: interactive,
        attributionControl: false
      });

      // OpenStreetMap tiles styled for Abyssal Teal (no API key watermark)
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
      }).addTo(map);

      const layerGroup = L.layerGroup().addTo(map);
      layerGroupRef.current = layerGroup;
      mapInstanceRef.current = map;

      setTimeout(() => {
        map.invalidateSize();
      }, 200);
    }

    const map = mapInstanceRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    map.invalidateSize();
    layerGroup.clearLayers();

    // 1. Suburb zones & hubs
    if (showAllSuburbs) {
      BLOEM_SUBURBS.forEach(sub => {
        const isOrderEndpoint =
          activeOrder &&
          (sub.name.toLowerCase() === activeOrder.pickupSuburb.toLowerCase() ||
            sub.name.toLowerCase() === activeOrder.deliverySuburb.toLowerCase());
        const isSelected = selectedSuburb && sub.name.toLowerCase() === selectedSuburb.toLowerCase();

        const circle = L.circle([sub.lat, sub.lng], {
          color: isSelected ? '#cbfffc' : 'rgba(0, 130, 124, 0.4)',
          fillColor: isSelected ? '#00827c' : '#003734',
          fillOpacity: isSelected ? 0.3 : 0.08,
          radius: 1100,
          weight: isSelected ? 2 : 1
        });
        circle.addTo(layerGroup);

        // Skip generic suburb label when Pickup/Drop-off pin is rendered there
        if (isOrderEndpoint) return;

        const suburbIcon = L.divIcon({
          className: 'custom-suburb-pin',
          html: `
            <div class="px-2.5 py-1 bg-[#003734] border ${isSelected ? 'border-[#cbfffc] text-[#ffffff] font-medium' : 'border-[#707777]/40 text-[#bbc7c6]'} text-[11px] font-matter rounded-[6px] whitespace-nowrap flex items-center gap-1.5 transform -translate-x-1/2 -translate-y-1/2">
              <span class="w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-[#cbfffc]' : 'bg-[#00827c]'}"></span>
              <span>${sub.name}</span>
            </div>
          `,
          iconSize: [0, 0],
          iconAnchor: [0, 0]
        });

        const marker = L.marker([sub.lat, sub.lng], { icon: suburbIcon });
        marker.bindPopup(`
          <div class="p-3 font-matter bg-[#011d1c] text-[#ffffff] rounded-[8px] border border-[#707777]/30">
            <div class="font-medium text-[#ffffff] text-sm flex items-center gap-1.5">
              <span class="w-2 h-2 rounded-full bg-[#cbfffc]"></span>
              ${sub.name}
            </div>
            <div class="text-xs text-[#bbc7c6] mt-1">Zone: <span class="text-[#edfffe]">${sub.zone} Hub</span></div>
            <div class="text-xs text-[#bbc7c6] mt-1">Target Speed: <strong class="text-[#fde9ff]">~${sub.baseEtaMinutes} mins</strong></div>
          </div>
        `);
        marker.addTo(layerGroup);
      });
    }

    // 2. Active Drivers
    drivers.filter(d => d.onDuty).forEach(drv => {
      const driverIcon = L.divIcon({
        className: 'custom-driver-pin',
        html: `
          <div class="relative flex items-center justify-center -translate-x-1/2 -translate-y-1/2">
            <div class="w-7 h-7 rounded-[6px] bg-[#003734] border border-[#cbfffc] text-[#ffffff] flex items-center justify-center">
              <span class="text-[10px] font-matter text-[#cbfffc] font-medium">🏍</span>
            </div>
            <div class="absolute -bottom-4 bg-[#011d1c] border border-[#707777]/40 text-[#ffffff] text-[9px] px-1.5 py-0.2 rounded-[4px] font-mono whitespace-nowrap">
              ${drv.name.split(' ')[0]}
            </div>
          </div>
        `,
        iconSize: [0, 0],
        iconAnchor: [0, 0]
      });

      const dMarker = L.marker([drv.currentLocation.lat, drv.currentLocation.lng], { icon: driverIcon });
      dMarker.bindPopup(`
        <div class="p-3 font-matter bg-[#011d1c] text-[#ffffff] rounded-[8px] border border-[#707777]/30">
          <div class="font-medium text-[#ffffff] text-sm">${drv.name}</div>
          <div class="text-[10px] text-[#bbc7c6] font-mono">${drv.bikeReg}</div>
          <div class="text-xs text-[#edfffe] mt-2">Rating: ★ ${drv.rating} • Trips: ${drv.totalDeliveries}</div>
        </div>
      `);
      dMarker.addTo(layerGroup);
    });

    // 2.5 Signed-in User Pinpoint Marker (IP or Moving Live GPS)
    if (userLocation) {
      const isGps = userLocation.source === 'gps' && userLocation.permission === 'allowed';
      const userPinIcon = L.divIcon({
        className: 'custom-live-rider',
        html: `
          <div class="relative flex items-center justify-center -translate-x-1/2 -translate-y-1/2">
            <span class="swift-beacon-ring absolute w-10 h-10 rounded-full ${isGps ? 'bg-[#cbfffc]/30 border-[#cbfffc]' : 'bg-[#edfffe]/20 border-[#edfffe]/50'} border"></span>
            <div class="relative w-4 h-4 rounded-full ${isGps ? 'bg-[#cbfffc]' : 'bg-[#fde9ff]'} border-2 border-[#012624]"></div>
            <div class="absolute -bottom-5 bg-[#011d1c] border border-[#00827c] text-[#edfffe] text-[9px] px-1.5 py-0.5 rounded-[4px] font-mono whitespace-nowrap">
              YOU • ${isGps ? 'GPS' : 'IP'}
            </div>
          </div>
        `,
        iconSize: [0, 0],
        iconAnchor: [0, 0]
      });
      L.marker([userLocation.lat, userLocation.lng], { icon: userPinIcon }).addTo(layerGroup);
    }

    // 3. Active Order Route
    if (activeOrder) {
      const pickupSub = BLOEM_SUBURBS.find(s => s.name.toLowerCase() === activeOrder.pickupSuburb.toLowerCase()) || BLOEM_SUBURBS[0];
      const deliverySub = BLOEM_SUBURBS.find(s => s.name.toLowerCase() === activeOrder.deliverySuburb.toLowerCase()) || BLOEM_SUBURBS[1];

      // Pickup Pin (offset cleanly above live rider badge so they never overlap)
      const pickupIcon = L.divIcon({
        className: 'custom-pickup-pin',
        html: `
          <div class="flex flex-col items-center -translate-x-1/2 -translate-y-12">
            <div class="bg-[#00827c] text-[#ffffff] text-[10px] font-matter px-2 py-0.5 rounded-[4px] uppercase tracking-[0.08em] font-medium whitespace-nowrap">
              Pickup • ${pickupSub.name}
            </div>
          </div>
        `,
        iconSize: [0, 0],
        iconAnchor: [0, 0]
      });
      L.marker([pickupSub.lat, pickupSub.lng], { icon: pickupIcon }).addTo(layerGroup);

      // Delivery Pin
      const dropoffIcon = L.divIcon({
        className: 'custom-dropoff-pin',
        html: `
          <div class="flex flex-col items-center -translate-x-1/2 -translate-y-12">
            <div class="bg-[#cbfffc] text-[#012624] text-[10px] font-matter px-2 py-0.5 rounded-[4px] uppercase tracking-[0.08em] font-medium whitespace-nowrap">
              Drop-off • ${deliverySub.name}
            </div>
          </div>
        `,
        iconSize: [0, 0],
        iconAnchor: [0, 0]
      });
      L.marker([deliverySub.lat, deliverySub.lng], { icon: dropoffIcon }).addTo(layerGroup);

      // Live Passenger GPS Beacon (distinct Lavender Phosphor ring)
      if (activeOrder.passengerLocation) {
        const paxFirst = (activeOrder.customerName || 'Passenger').split(' ')[0];
        const livePaxIcon = L.divIcon({
          className: 'custom-live-rider',
          html: `
            <div class="relative flex items-center justify-center -translate-x-1/2 -translate-y-1/2">
              <span class="swift-beacon-ring absolute w-11 h-11 rounded-full bg-[#fde9ff]/30 border border-[#fde9ff]/60"></span>
              <div class="relative w-8 h-8 rounded-[8px] bg-[#011d1c] border-2 border-[#fde9ff] text-[#fde9ff] flex items-center justify-center">
                <span class="text-[10px] font-mono font-medium">PAX</span>
              </div>
              <div class="absolute -bottom-5 bg-[#011d1c] border border-[#fde9ff]/60 text-[#fde9ff] text-[9px] px-1.5 py-0.5 rounded-[4px] font-mono whitespace-nowrap">
                PAX • ${paxFirst}
              </div>
            </div>
          `,
          iconSize: [0, 0],
          iconAnchor: [0, 0]
        });
        const paxMarker = L.marker([activeOrder.passengerLocation.lat, activeOrder.passengerLocation.lng], { icon: livePaxIcon });
        paxMarker.bindPopup(`
          <div class="p-3 font-matter bg-[#011d1c] text-[#ffffff] rounded-[8px] border border-[#fde9ff]/60">
            <div class="font-medium text-[#fde9ff] text-xs uppercase tracking-wider">Live Passenger GPS</div>
            <div class="text-sm font-medium text-[#ffffff] mt-1">${activeOrder.customerName}</div>
            <div class="text-[10px] font-mono text-[#edfffe] mt-1">${activeOrder.passengerLocation.lat.toFixed(5)}, ${activeOrder.passengerLocation.lng.toFixed(5)}</div>
          </div>
        `);
        paxMarker.addTo(layerGroup);
      }

      // Live Rider with pulsing GPS beacon
      if (activeOrder.currentLocation) {
        const riderLabel = (activeOrder.assignedDriverName || 'SwiftMoto Rider').split(' ')[0];
        const liveRiderIcon = L.divIcon({
          className: 'custom-live-rider',
          html: `
            <div class="relative flex items-center justify-center -translate-x-1/2 -translate-y-1/2">
              <span class="swift-beacon-ring absolute w-12 h-12 rounded-full bg-[#cbfffc]/35 border border-[#cbfffc]/60"></span>
              <div class="relative w-9 h-9 rounded-[8px] bg-[#00827c] border-2 border-[#ffffff] text-[#ffffff] flex items-center justify-center">
                <span class="text-xs font-mono font-medium">SM</span>
              </div>
              <div class="absolute -bottom-5 bg-[#011d1c] border border-[#cbfffc]/60 text-[#cbfffc] text-[9px] px-1.5 py-0.5 rounded-[4px] font-mono whitespace-nowrap">
                LIVE • ${riderLabel}
              </div>
            </div>
          `,
          iconSize: [0, 0],
          iconAnchor: [0, 0]
        });
        const liveMarker = L.marker([activeOrder.currentLocation.lat, activeOrder.currentLocation.lng], { icon: liveRiderIcon });
        liveMarker.bindPopup(`
          <div class="p-3 font-matter bg-[#011d1c] text-[#ffffff] rounded-[8px] border border-[#00827c]">
            <div class="font-medium text-[#cbfffc] text-xs uppercase tracking-wider">Live Rider Telemetry</div>
            <div class="text-sm font-medium text-[#ffffff] mt-1">${activeOrder.assignedDriverName || 'SwiftMoto Rider'}</div>
            <div class="text-[11px] font-mono text-[#bbc7c6] mt-0.5">${activeOrder.riderBikeReg || 'FS-MOTO'} • ETA ~${activeOrder.etaMinutes}m</div>
            <div class="text-[10px] font-mono text-[#edfffe] mt-1">${activeOrder.currentLocation.lat.toFixed(5)}, ${activeOrder.currentLocation.lng.toFixed(5)}</div>
          </div>
        `);
        liveMarker.addTo(layerGroup);

        const routePoints: [number, number][] =
          roadRouteCoords && roadRouteCoords.length >= 2
            ? roadRouteCoords
            : [
                [pickupSub.lat, pickupSub.lng],
                [activeOrder.currentLocation.lat, activeOrder.currentLocation.lng],
                [deliverySub.lat, deliverySub.lng]
              ];

        const polyline = L.polyline(routePoints, {
          color: '#cbfffc',
          weight: 3.5,
          opacity: 0.9,
          dashArray: roadRouteCoords && roadRouteCoords.length > 2 ? undefined : '6, 8',
          lineCap: 'round'
        });
        polyline.addTo(layerGroup);

        if (fittedOrderIdRef.current !== activeOrder.id) {
          const bounds = L.latLngBounds(routePoints);
          map.fitBounds(bounds, { padding: [60, 60], maxZoom: 14 });
          fittedOrderIdRef.current = activeOrder.id;
        }
      }
    } else if (selectedSuburb) {
      const sub = BLOEM_SUBURBS.find(s => s.name.toLowerCase() === selectedSuburb.toLowerCase());
      if (sub) {
        map.setView([sub.lat, sub.lng], 14, { animate: true });
      }
    }
  }, [activeOrder, drivers, userLocation, roadRouteCoords, selectedSuburb, showAllSuburbs, interactive]);

  useEffect(() => {
    const handleResize = () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize();
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div 
      ref={mapContainerRef} 
      style={{ height, width: '100%' }} 
      className="rounded-[16px] overflow-hidden border border-[#707777]/30 bg-[#011d1c]" 
    />
  );
};
