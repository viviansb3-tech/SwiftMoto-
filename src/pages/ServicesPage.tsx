import React from 'react';
import { useApp } from '../context/AppContext';
import { ArrowUpRight } from 'lucide-react';

export const ServicesPage: React.FC = () => {
  const { setCurrentTab } = useApp();

  const services = [
    {
      id: 'standard',
      title: 'Standard Rapid Courier',
      tag: 'POINT-TO-POINT EXPRESS',
      badge: '30–45 Mins',
      desc: 'High-agility motorcycle delivery for urgent documents, keys, tech accessories, and small parcels across Bloemfontein.',
      specs: ['Up to 5kg cargo capacity', 'Waterproof sealed top-box', 'Live GPS telemetry link', 'Digital SMS proof of handover'],
      idealFor: 'Urgent home items, legal briefs, student electronics, trade tools',
      startingPrice: 'R35.00'
    },
    {
      id: 'food',
      title: 'Food & Hot Meal Dispatch',
      tag: 'THERMAL RETENTION',
      badge: 'Piping Hot',
      desc: 'Custom heat-retaining food containers and stabilized beverage cages keeping restaurant orders hot and drinks intact.',
      specs: ['Multi-compartment thermal foam', 'Spill-resistant drink stabilizer', 'Direct kitchen-to-doorstep run', 'Contactless handover available'],
      idealFor: 'Restaurants, artisan kitchens, bakeries, Kovsie student meals',
      startingPrice: 'R35.00'
    },
    {
      id: 'pharmacy',
      title: 'Pharmacy & Health Collections',
      tag: 'CONFIDENTIAL & SEALED',
      badge: 'Verified ID',
      desc: 'Secure pickup of chronic medications from Dis-Chem, Clicks, or hospital pharmacies with tamper-evident security seals.',
      specs: ['Tamper-evident security bags', 'Dispensary prescription validation', 'Temperature-protected box', 'Doorstep OTP verification'],
      idealFor: 'Patients, elderly residents, dental labs, clinic deliveries',
      startingPrice: 'R40.00'
    },
    {
      id: 'retail',
      title: 'Retail & Click-and-Collect',
      tag: 'MALL-TO-DOOR',
      badge: 'Shopping Assist',
      desc: 'We pick up pre-paid retail orders from Mimosa Mall, Waterfront, Preller Square, and local specialty boutiques.',
      specs: ['Merchant order reference pass-through', 'Fragile item handling', 'Instant receipt upload', 'Fast doorstep drop'],
      idealFor: 'Fashion retail, boutique gifts, hardware parts, cosmetics',
      startingPrice: 'R45.00'
    },
    {
      id: 'scheduled',
      title: 'Scheduled & Recurring Logistics',
      tag: 'TIME-SLOT GUARANTEED',
      badge: 'Scheduled',
      desc: 'Pre-schedule deliveries hours or days in advance for exact time windows. Perfect for business daily runs and routine shipments.',
      specs: ['Pre-allocated dedicated rider', 'Recurring weekly schedule support', 'Calendar notification to recipient', 'Priority dispatch queue'],
      idealFor: 'Inter-branch corporate files, daily bakery drops, routine parcels',
      startingPrice: 'R35.00'
    },
    {
      id: 'business',
      title: 'Business Merchant Fleet',
      tag: 'CONTRACT SLA',
      badge: 'B2B Fleet',
      desc: 'Outsource your local delivery operations with centralized web dispatch, monthly consolidated billing, and dedicated riders.',
      specs: ['Dedicated merchant dashboard', 'Monthly 30-day tax invoicing', 'Dedicated account manager', 'API webhooks ready'],
      idealFor: 'E-commerce stores, automotive parts, multi-branch retailers',
      startingPrice: 'Volume Rates'
    }
  ];

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-16 space-y-16">
      
      <div className="space-y-3 max-w-2xl">
        <div className="eyebrow-label text-[#edfffe]">
          FLEET CATALOG
        </div>
        <h1 className="text-4xl sm:text-5xl font-matter font-medium text-[#ffffff] tracking-[-0.04em]">
          Logistics Divisions
        </h1>
        <p className="text-base font-matter text-[#bbc7c6]">
          From confidential pharmaceutical collections to high-volume commercial merchant routes across Bloemfontein.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((srv) => (
          <div
            key={srv.id}
            className="card-kelp flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] font-matter uppercase tracking-[0.15em] text-[#cbfffc]">
                  {srv.tag}
                </span>
                <span className="text-[10px] font-matter uppercase tracking-[0.12em] px-2 py-0.5 rounded-[4px] bg-[#012624] text-[#bbc7c6] border border-[#707777]/30">
                  {srv.badge}
                </span>
              </div>

              <h3 className="font-matter font-medium text-2xl text-[#ffffff] tracking-[-0.02em] mb-2">{srv.title}</h3>
              <p className="text-xs font-matter text-[#bbc7c6] leading-[1.4] mb-6">{srv.desc}</p>

              <div className="space-y-2 mb-6">
                <div className="eyebrow-label text-[#edfffe] text-[10px]">CAPABILITIES:</div>
                {srv.specs.map((s, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs font-matter text-[#bbc7c6]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#cbfffc]"></span>
                    <span>{s}</span>
                  </div>
                ))}
              </div>

              <div className="p-3.5 rounded-[8px] bg-[#012624] border border-[#707777]/20 text-xs font-matter text-[#bbc7c6] mb-6">
                <span className="text-[#ffffff] font-medium">Ideal For:</span> {srv.idealFor}
              </div>
            </div>

            <div className="pt-4 border-t border-[#707777]/30 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-[#bbc7c6] block font-matter uppercase tracking-[0.12em]">Starting Fare</span>
                <span className="font-matter font-medium text-lg text-[#ffffff]">{srv.startingPrice}</span>
              </div>

              <button
                onClick={() => setCurrentTab('order-wizard')}
                className="btn-aurora py-2.5 px-4 text-xs"
              >
                <span>Book Service</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
