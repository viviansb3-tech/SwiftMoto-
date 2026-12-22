import React from 'react';
import { Navigation, MapPin, ArrowUpRight, X } from 'lucide-react';
import { Order } from '../../types';
import { resolveOrderWazeTargets } from '../../utils/navigation';

interface WazeNavigationModalProps {
  order: Order;
  isOpen: boolean;
  onClose: () => void;
  onLaunchWaze: (leg: 'pickup' | 'dropoff', url: string) => void;
}

export const WazeNavigationModal: React.FC<WazeNavigationModalProps> = ({
  order,
  isOpen,
  onClose,
  onLaunchWaze,
}) => {
  if (!isOpen) return null;

  const { pickup, dropoff } = resolveOrderWazeTargets(order);

  const openWaze = (leg: 'pickup' | 'dropoff', url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
    onLaunchWaze(leg, url);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-[#011d1c]/85 backdrop-blur-md z-[1200] flex items-end sm:items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Waze Turn-by-Turn Navigation"
    >
      <div className="swift-slide-up card-kelp border border-[#00827c] max-w-md w-full p-6 space-y-5">
        <div className="flex items-start justify-between gap-4 border-b border-[#707777]/30 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[8px] bg-[#012624] border border-[#cbfffc] flex items-center justify-center">
              <Navigation className="w-5 h-5 text-[#cbfffc]" />
            </div>
            <div>
              <div className="eyebrow-label text-[#edfffe]">WAZE NAVIGATION</div>
              <h3 className="font-matter font-medium text-base text-[#ffffff]">
                Select Route Leg ({order.trackingNumber})
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Waze navigation picker"
            className="p-1.5 text-[#bbc7c6] hover:text-[#ffffff] rounded-[6px] hover:bg-[#012624] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={() => openWaze('pickup', pickup.wazeUrl)}
            className="w-full text-left p-4 rounded-[10px] bg-[#011d1c] border border-[#707777]/40 hover:border-[#cbfffc] transition-colors flex items-center justify-between gap-3"
          >
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 text-[10px] font-matter uppercase tracking-[0.12em] text-[#cbfffc]">
                <MapPin className="w-3.5 h-3.5" />
                <span>Navigate to Pickup</span>
              </div>
              <div className="text-sm font-matter font-medium text-[#ffffff] truncate">
                {pickup.suburb} ({pickup.address})
              </div>
              <div className="text-[11px] font-mono text-[#bbc7c6]">
                {pickup.lat.toFixed(4)}, {pickup.lng.toFixed(4)}
              </div>
            </div>
            <span className="btn-kelp py-2 px-3 text-xs flex-shrink-0">
              <span>Waze</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => openWaze('dropoff', dropoff.wazeUrl)}
            className="w-full text-left p-4 rounded-[10px] bg-[#011d1c] border border-[#00827c] hover:border-[#cbfffc] transition-colors flex items-center justify-between gap-3"
          >
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 text-[10px] font-matter uppercase tracking-[0.12em] text-[#fde9ff]">
                <MapPin className="w-3.5 h-3.5" />
                <span>Navigate to Drop-off</span>
              </div>
              <div className="text-sm font-matter font-medium text-[#ffffff] truncate">
                {dropoff.suburb} ({dropoff.address})
              </div>
              <div className="text-[11px] font-mono text-[#bbc7c6]">
                {dropoff.lat.toFixed(4)}, {dropoff.lng.toFixed(4)}
              </div>
            </div>
            <span className="btn-aurora py-2 px-3 text-xs flex-shrink-0">
              <span>Waze</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>

        <p className="text-[11px] font-matter text-[#bbc7c6]">
          Launches turn-by-turn Waze routing directly to the verified Bloemfontein coordinates.
        </p>
      </div>
    </div>
  );
};
