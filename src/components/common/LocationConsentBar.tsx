import React from 'react';
import { LocateFixed, ShieldOff, Globe } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const LocationConsentBar: React.FC = () => {
  const { userLocation, allowLiveLocation, denyLiveLocation, isAuthenticated } = useApp();

  const isGps = userLocation.source === 'gps' && userLocation.permission === 'allowed';

  return (
    <div className="p-3.5 rounded-[10px] bg-[#011d1c] border border-[#00827c]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-start gap-2.5 min-w-0">
        <div className="w-8 h-8 rounded-[6px] bg-[#003734] border border-[#00827c] flex items-center justify-center flex-shrink-0">
          {isGps ? (
            <LocateFixed className="w-4 h-4 text-[#cbfffc]" />
          ) : (
            <Globe className="w-4 h-4 text-[#fde9ff]" />
          )}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-matter font-medium text-[#ffffff]">
            <span>
              {isGps ? 'Live GPS Pinpoint Active' : 'IP Approximate Pinpoint'}
            </span>
            <span className="px-1.5 py-0.5 rounded-[4px] bg-[#012624] border border-[#707777]/40 text-[10px] font-mono text-[#cbfffc]">
              {isGps ? `±${userLocation.accuracyMeters || 15}m` : userLocation.city || 'IP Geo'}
            </span>
            {isAuthenticated && (
              <span className="text-[10px] font-mono text-[#edfffe]">
                {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
              </span>
            )}
          </div>
          <p className="text-[11px] font-matter text-[#bbc7c6]">
            {isGps
              ? `Moving with your device (${userLocation.speedKmh} km/h). Updated ${userLocation.updatedAt}.`
              : 'Allow live GPS so your pinpoint moves with you on the map, or keep IP-only privacy.'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        <button
          type="button"
          onClick={allowLiveLocation}
          className={`px-3 py-2 rounded-[6px] text-[11px] font-matter uppercase tracking-[0.08em] transition-colors ${
            isGps
              ? 'bg-[#00827c] text-[#ffffff] border border-[#cbfffc]'
              : 'btn-aurora !py-2 !px-3'
          }`}
        >
          {isGps ? 'GPS Allowed ✓' : 'Allow Live GPS'}
        </button>
        <button
          type="button"
          onClick={denyLiveLocation}
          className={`px-3 py-2 rounded-[6px] text-[11px] font-matter border transition-colors ${
            userLocation.permission === 'denied'
              ? 'bg-[#003734] border-[#fde9ff]/60 text-[#fde9ff]'
              : 'bg-[#012624] border-[#707777]/40 text-[#bbc7c6] hover:text-[#ffffff]'
          }`}
        >
          <ShieldOff className="w-3 h-3 inline mr-1" />
          <span>Don&apos;t Allow</span>
        </button>
      </div>
    </div>
  );
};
