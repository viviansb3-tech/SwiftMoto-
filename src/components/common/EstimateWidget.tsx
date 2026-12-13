import React, { useState } from 'react';
import { BLOEM_SUBURBS, calculateDeliveryQuote } from '../../data/bloemfonteinData';
import { useApp } from '../../context/AppContext';
import { PackageSize } from '../../types';
import { ArrowUpRight } from 'lucide-react';

interface EstimateWidgetProps {
  compact?: boolean;
}

export const EstimateWidget: React.FC<EstimateWidgetProps> = ({ compact = false }) => {
  const { setCurrentTab } = useApp();
  
  const [pickup, setPickup] = useState<string>('Westdene');
  const [delivery, setDelivery] = useState<string>('Universitas');
  const [packageSize, setPackageSize] = useState<PackageSize>('small');
  const [isImmediate, setIsImmediate] = useState<boolean>(true);

  const quote = calculateDeliveryQuote(pickup, delivery, packageSize, isImmediate);

  const handleStartOrder = () => {
    sessionStorage.setItem('swiftmoto_draft_quote', JSON.stringify({
      pickup,
      delivery,
      packageSize,
      isImmediate,
      quote
    }));
    setCurrentTab('order-wizard');
  };

  return (
    <div className={`bg-[#003734] rounded-[16px] p-8 relative ${compact ? '' : 'max-w-md w-full'}`}>
      
      {/* Top Eyebrow */}
      <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#707777]/30">
        <div>
          <div className="eyebrow-label text-[#edfffe]">FARE CALCULATOR</div>
          <h3 className="font-matter font-medium text-xl text-[#ffffff] tracking-[-0.02em] mt-1">Instant Corridor Quote</h3>
        </div>
        <span className="text-[10px] font-matter font-medium uppercase tracking-[0.12em] text-[#cbfffc] bg-[#012624] px-2.5 py-1 rounded-[6px] border border-[#00827c]/40">
          ● RADAR READY
        </span>
      </div>

      <div className="space-y-4">
        {/* Pickup */}
        <div>
          <label className="block text-xs font-matter font-medium uppercase tracking-[0.08em] text-[#bbc7c6] mb-1.5">
            Collection Suburb (Pickup)
          </label>
          <select
            value={pickup}
            onChange={(e) => setPickup(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs font-matter text-[#ffffff] focus:outline-none focus:border-[#cbfffc]"
          >
            {BLOEM_SUBURBS.map((sub) => (
              <option key={`pickup-${sub.id}`} value={sub.name} className="bg-[#012624] text-[#ffffff]">
                {sub.name} ({sub.zone})
              </option>
            ))}
          </select>
        </div>

        {/* Dropoff */}
        <div>
          <label className="block text-xs font-matter font-medium uppercase tracking-[0.08em] text-[#bbc7c6] mb-1.5">
            Destination Suburb (Drop-off)
          </label>
          <select
            value={delivery}
            onChange={(e) => setDelivery(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs font-matter text-[#ffffff] focus:outline-none focus:border-[#cbfffc]"
          >
            {BLOEM_SUBURBS.map((sub) => (
              <option key={`del-${sub.id}`} value={sub.name} className="bg-[#012624] text-[#ffffff]">
                {sub.name} ({sub.zone})
              </option>
            ))}
          </select>
        </div>

        {/* Package Classification */}
        <div>
          <label className="block text-xs font-matter font-medium uppercase tracking-[0.08em] text-[#bbc7c6] mb-1.5">
            Package Classification
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'small', label: 'Small / Rx', desc: '< 2kg' },
              { id: 'medium', label: 'Medium', desc: '2 - 5kg' },
              { id: 'large', label: 'Cargo Box', desc: '5 - 10kg' }
            ].map((size) => (
              <button
                key={size.id}
                type="button"
                onClick={() => setPackageSize(size.id as PackageSize)}
                className={`py-2 px-2 rounded-[6px] text-xs font-matter transition-colors text-center border ${
                  packageSize === size.id
                    ? 'border-[#cbfffc] bg-[#012624] text-[#ffffff] font-medium'
                    : 'border-[#707777]/30 bg-[#011d1c]/60 text-[#bbc7c6] hover:border-[#707777]'
                }`}
              >
                <div className="leading-tight">{size.label}</div>
                <div className="text-[10px] text-[#bbc7c6] mt-0.5">{size.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Delivery Timing */}
        <div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setIsImmediate(true)}
              className={`py-2 px-3 rounded-[6px] text-xs font-matter uppercase tracking-[0.05em] border transition-colors ${
                isImmediate
                  ? 'border-[#cbfffc] bg-[#012624] text-[#ffffff] font-medium'
                  : 'border-[#707777]/30 bg-[#011d1c]/60 text-[#bbc7c6] hover:text-[#ffffff]'
              }`}
            >
              Rapid (30–45m)
            </button>
            <button
              type="button"
              onClick={() => setIsImmediate(false)}
              className={`py-2 px-3 rounded-[6px] text-xs font-matter uppercase tracking-[0.05em] border transition-colors ${
                !isImmediate
                  ? 'border-[#cbfffc] bg-[#012624] text-[#ffffff] font-medium'
                  : 'border-[#707777]/30 bg-[#011d1c]/60 text-[#bbc7c6] hover:text-[#ffffff]'
              }`}
            >
              Scheduled Slot
            </button>
          </div>
        </div>

        {/* Pricing Output */}
        <div className="bg-[#011d1c] rounded-[12px] p-4 border border-[#707777]/20 space-y-3">
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#bbc7c6] block">Total Estimated Fee</span>
              <span className="text-xs text-[#edfffe] font-matter">No surge multiplier</span>
            </div>
            <div className="text-right">
              <span className="text-3xl font-matter font-medium text-[#fde9ff] tracking-[-0.04em]">R{quote.totalZar}</span>
              <span className="text-[10px] text-[#bbc7c6] block font-mono">ZAR (VAT Inc.)</span>
            </div>
          </div>

          <div className="pt-2 border-t border-[#707777]/20 grid grid-cols-2 gap-2 text-xs font-matter text-[#bbc7c6]">
            <div>
              Target: <strong className="text-[#ffffff]">~{quote.etaMinutes} mins</strong>
            </div>
            <div className="text-right">
              Distance: <strong className="text-[#ffffff]">{quote.distanceKm} km</strong>
            </div>
          </div>
        </div>

        {/* Primary CTA in Aurora Gradient */}
        <button
          type="button"
          onClick={handleStartOrder}
          className="w-full btn-aurora py-3.5"
        >
          <span>Dispatch Order with Quote</span>
          <ArrowUpRight className="w-4 h-4" />
        </button>

        <div className="text-[10px] text-center font-matter text-[#bbc7c6]">
          Real-time GPS tracking & digital signature POD included
        </div>
      </div>
    </div>
  );
};
