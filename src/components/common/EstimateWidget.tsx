import React, { useState } from 'react';
import { BLOEM_SUBURBS, calculateTaxiFare } from '../../data/bloemfonteinData';
import { useApp } from '../../context/AppContext';
import { CarComfortTier } from '../../types';
import { ArrowUpRight } from 'lucide-react';

interface EstimateWidgetProps {
  compact?: boolean;
}

export const EstimateWidget: React.FC<EstimateWidgetProps> = ({ compact = false }) => {
  const { setCurrentTab } = useApp();

  const [pickup, setPickup] = useState<string>('Westdene');
  const [delivery, setDelivery] = useState<string>('Universitas');
  const [comfortTier, setComfortTier] = useState<CarComfortTier>('comfort');
  const [passengerCount, setPassengerCount] = useState<number>(1);

  const quote = calculateTaxiFare(pickup, delivery, comfortTier, passengerCount);

  const handleStartOrder = () => {
    setCurrentTab('order-wizard');
  };

  return (
    <div className={`bg-[#003734] rounded-[16px] p-6 sm:p-8 border border-[#707777]/20 relative ${compact ? '' : 'max-w-md w-full'}`}>
      <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#707777]/30">
        <div>
          <div className="eyebrow-label text-[#edfffe]">TAXI FARE CALCULATOR</div>
          <h3 className="font-matter font-medium text-xl text-[#ffffff] tracking-[-0.02em] mt-1">
            Instant Ride Quote
          </h3>
        </div>
        <span className="text-[10px] font-matter font-medium uppercase tracking-[0.12em] text-[#cbfffc] bg-[#012624] px-2.5 py-1 rounded-[6px] border border-[#00827c]/40">
          LIVE RATES
        </span>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-matter font-medium uppercase tracking-[0.08em] text-[#bbc7c6] mb-1.5">
            Pickup Suburb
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

        <div>
          <label className="block text-xs font-matter font-medium uppercase tracking-[0.08em] text-[#bbc7c6] mb-1.5">
            Destination Suburb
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

        <div>
          <label className="block text-xs font-matter font-medium uppercase tracking-[0.08em] text-[#bbc7c6] mb-1.5">
            Car Comfort Tier
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'standard', label: 'Standard', desc: '1.0x' },
              { id: 'comfort', label: 'Comfort', desc: '1.35x' },
              { id: 'top_rated', label: 'Top-Rated', desc: '1.75x' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setComfortTier(t.id as CarComfortTier)}
                className={`p-2.5 rounded-[6px] border text-center transition-colors ${
                  comfortTier === t.id
                    ? 'bg-[#012624] border-[#cbfffc] text-[#ffffff]'
                    : 'bg-[#011d1c] border-[#707777]/30 text-[#bbc7c6]'
                }`}
              >
                <div className="text-xs font-matter font-medium">{t.label}</div>
                <div className="text-[10px] font-mono text-[#cbfffc]">{t.desc}</div>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-matter font-medium uppercase tracking-[0.08em] text-[#bbc7c6] mb-1.5">
            Passengers
          </label>
          <div className="grid grid-cols-4 gap-2">
            {[1, 2, 3, 4].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setPassengerCount(n)}
                className={`py-2 rounded-[6px] border text-xs font-mono transition-colors ${
                  passengerCount === n
                    ? 'bg-[#012624] border-[#cbfffc] text-[#cbfffc]'
                    : 'bg-[#011d1c] border-[#707777]/30 text-[#bbc7c6]'
                }`}
              >
                {n} Pax
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 rounded-[10px] bg-[#011d1c] border border-[#707777]/30 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-mono uppercase text-[#bbc7c6]">
              {quote.distanceKm} km • ~{quote.etaMinutes} mins
            </div>
            <div className="text-2xl font-matter font-medium text-[#fde9ff]">
              R{quote.totalZar}
            </div>
          </div>
          <button type="button" onClick={handleStartOrder} className="btn-aurora !py-2.5 !px-4 text-xs">
            <span>Book Taxi</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
