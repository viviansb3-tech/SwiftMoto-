import React from 'react';
import { useApp } from '../context/AppContext';
import { ArrowUpRight } from 'lucide-react';

export const AboutUsPage: React.FC = () => {
  const { setCurrentTab } = useApp();

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-16 space-y-16">
      
      <div className="space-y-3 max-w-2xl">
        <div className="eyebrow-label text-[#edfffe]">ORGANIZATION PRINCIPLES</div>
        <h1 className="text-4xl sm:text-5xl font-matter font-medium text-[#ffffff] tracking-[-0.04em]">
          About SwiftMoto Express
        </h1>
        <p className="text-base font-matter text-[#bbc7c6]">
          Engineered to build Bloemfontein’s fastest, safest, and most accountable motorcycle courier infrastructure.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="card-kelp space-y-4">
          <div className="eyebrow-label text-[#edfffe]">THE MISSION</div>
          <h3 className="font-matter font-medium text-3xl text-[#ffffff] tracking-[-0.02em]">Hyper-Fast Spatial Mobility</h3>
          <p className="text-sm font-matter text-[#bbc7c6] leading-[1.4]">
            To connect Bloemfontein consumers, medical clinics, and local merchants through 30–45 minute motorcycle courier journeys, while providing sustainable, high-earning opportunities for local motorcycle riders.
          </p>
        </div>

        <div className="card-deep space-y-4">
          <div className="eyebrow-label text-[#edfffe]">CORE STANDARDS</div>
          <h3 className="font-matter font-medium text-3xl text-[#ffffff] tracking-[-0.02em]">Zero Compromise on Trust</h3>
          <p className="text-sm font-matter text-[#bbc7c6] leading-[1.4]">
            Every trip is backed by real-time GPS telemetry, tamper-evident parcel packaging, verified background-checked riders, and transparent non-surge pricing.
          </p>
        </div>
      </div>

      <div className="card-kelp space-y-8">
        <div className="eyebrow-label text-[#edfffe]">CORE PILLARS</div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-[8px] bg-[#012624] border border-[#707777]/30 space-y-2">
            <div className="text-[#ffffff] font-matter font-medium text-base">1. Real-Time Telemetry</div>
            <p className="text-xs font-matter text-[#bbc7c6]">No hidden dispatch delays. Transparent GPS tracking gives customers total situational awareness.</p>
          </div>
          <div className="p-6 rounded-[8px] bg-[#012624] border border-[#707777]/30 space-y-2">
            <div className="text-[#ffffff] font-matter font-medium text-base">2. Rider-First Economics</div>
            <p className="text-xs font-matter text-[#bbc7c6]">Our riders are the heartbeat of the network. We provide safety gear, fair earnings, and maintenance training.</p>
          </div>
          <div className="p-6 rounded-[8px] bg-[#012624] border border-[#707777]/30 space-y-2">
            <div className="text-[#ffffff] font-matter font-medium text-base">3. Free State Native</div>
            <p className="text-xs font-matter text-[#bbc7c6]">Engineered specifically for Bloemfontein’s unique street layout, campus corridors, and commercial hubs.</p>
          </div>
        </div>
      </div>

    </div>
  );
};
