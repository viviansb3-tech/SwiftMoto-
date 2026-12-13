import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { BLOEM_SUBURBS, BLOEMFONTEIN_CENTER } from '../../data/bloemfonteinData';
import { Order, Driver } from '../../types';

interface BloemfonteinMapProps {
  activeOrder?: Order | null;
  drivers?: Driver[];
  selectedSuburb?: string | null;
  height?: string;
  showAllSuburbs?: boolean;
  interactive?: boolean;
}

export const BloemfonteinMap: React.FC<BloemfonteinMapProps> = ({
  activeOrder,
  drivers = [],
  selectedSuburb,
  height = '450px',
  showAllSuburbs = true,
  interactive = true
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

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

      // CartoDB Dark Matter tiles matching Abyssal Teal
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 19,
        subdomains: 'abcd',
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
        const isSelected = selectedSuburb && sub.name.toLowerCase() === selectedSuburb.toLowerCase();

        const circle = L.circle([sub.lat, sub.lng], {
          color: isSelected ? '#cbfffc' : 'rgba(0, 130, 124, 0.4)',
          fillColor: isSelected ? '#00827c' : '#003734',
          fillOpacity: isSelected ? 0.3 : 0.08,
          radius: 1100,
          weight: isSelected ? 2 : 1
        });
        circle.addTo(layerGroup);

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

    // 3. Active Order Route
    if (activeOrder) {
      const pickupSub = BLOEM_SUBURBS.find(s => s.name.toLowerCase() === activeOrder.pickupSuburb.toLowerCase()) || BLOEM_SUBURBS[0];
      const deliverySub = BLOEM_SUBURBS.find(s => s.name.toLowerCase() === activeOrder.deliverySuburb.toLowerCase()) || BLOEM_SUBURBS[1];

      // Pickup Pin
      const pickupIcon = L.divIcon({
        className: 'custom-pickup-pin',
        html: `
          <div class="flex flex-col items-center -translate-x-1/2 -translate-y-full">
            <div class="bg-[#00827c] text-[#ffffff] text-[10px] font-matter px-2 py-0.5 rounded-[4px] uppercase tracking-[0.08em] font-medium">
              Pickup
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
          <div class="flex flex-col items-center -translate-x-1/2 -translate-y-full">
            <div class="bg-[#cbfffc] text-[#012624] text-[10px] font-matter px-2 py-0.5 rounded-[4px] uppercase tracking-[0.08em] font-medium">
              Drop-off
            </div>
          </div>
        `,
        iconSize: [0, 0],
        iconAnchor: [0, 0]
      });
      L.marker([deliverySub.lat, deliverySub.lng], { icon: dropoffIcon }).addTo(layerGroup);

      // Live Rider
      if (activeOrder.currentLocation) {
        const liveRiderIcon = L.divIcon({
          className: 'custom-live-rider',
          html: `
            <div class="relative flex items-center justify-center -translate-x-1/2 -translate-y-1/2">
              <div class="w-9 h-9 rounded-[6px] bg-[#00827c] border-2 border-[#ffffff] text-[#ffffff] flex items-center justify-center">
                <span class="text-xs">🏍</span>
              </div>
            </div>
          `,
          iconSize: [0, 0],
          iconAnchor: [0, 0]
        });
        L.marker([activeOrder.currentLocation.lat, activeOrder.currentLocation.lng], { icon: liveRiderIcon }).addTo(layerGroup);

        const routePoints: [number, number][] = [
          [pickupSub.lat, pickupSub.lng],
          [activeOrder.currentLocation.lat, activeOrder.currentLocation.lng],
          [deliverySub.lat, deliverySub.lng]
        ];

        const polyline = L.polyline(routePoints, {
          color: '#cbfffc',
          weight: 3,
          opacity: 0.9,
          dashArray: '6, 8',
          lineCap: 'round'
        });
        polyline.addTo(layerGroup);

        const bounds = L.latLngBounds(routePoints);
        map.fitBounds(bounds, { padding: [60, 60], maxZoom: 14 });
      }
    } else if (selectedSuburb) {
      const sub = BLOEM_SUBURBS.find(s => s.name.toLowerCase() === selectedSuburb.toLowerCase());
      if (sub) {
        map.setView([sub.lat, sub.lng], 14, { animate: true });
      }
    }
  }, [activeOrder, drivers, selectedSuburb, showAllSuburbs, interactive]);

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
