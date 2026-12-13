import React from 'react';
import { useApp } from '../context/AppContext';
import { EstimateWidget } from '../components/common/EstimateWidget';
import { ArrowUpRight } from 'lucide-react';

export const PricingPage: React.FC = () => {
  const { setCurrentTab } = useApp();

  const businessTiers = [
    {
      name: 'Pay-As-You-Go',
      price: 'Standard Rates',
      period: 'No commitment',
      desc: 'Ideal for occasional deliveries, student items, and spontaneous retail runs.',
      features: [
        'R35 base fare (first 3km)',
        'R8.50 per additional km',
        'Live GPS tracking link',
        'Digital POD receipts',
        'Standard dispatch desk'
      ],
      cta: 'Dispatch Now',
      popular: false
    },
    {
      name: 'Swift Starter',
      price: 'R950',
      period: '/ month',
      desc: 'Perfect for local boutiques, bakeries and clinics sending 25–40 deliveries monthly.',
      features: [
        'Includes 25 deliveries / month',
        '10% discount on overflow orders',
        'Merchant portal access',
        'Monthly consolidated tax invoice',
        'Priority driver queue'
      ],
      cta: 'Subscribe Starter',
      popular: true
    },
    {
      name: 'Swift Growth',
      price: 'R2,450',
      period: '/ month',
      desc: 'Tailored for busy restaurants, pharmacies, and e-commerce brands with 75+ monthly deliveries.',
      features: [
        'Includes 70 deliveries / month',
        '18% discount on overflow orders',
        'Multi-branch portal management',
        'Dedicated Account Manager',
        'Custom SMS sender ID for clients',
        'Direct API endpoint access'
      ],
      cta: 'Subscribe Growth',
      popular: false
    }
  ];

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-16 space-y-16">
      
      <div className="space-y-3 max-w-2xl">
        <div className="eyebrow-label text-[#edfffe]">
          TRANSPARENT RATES
        </div>
        <h1 className="text-4xl sm:text-5xl font-matter font-medium text-[#ffffff] tracking-[-0.04em]">
          Predictable Pricing Model
        </h1>
        <p className="text-base font-matter text-[#bbc7c6]">
          Zero hidden fuel surcharges or peak traffic multipliers. You only pay for exact distance traveled.
        </p>
      </div>

      {/* Formula & Calculator Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        <div className="lg:col-span-7 space-y-6">
          <div className="card-kelp space-y-6">
            <h2 className="text-2xl font-matter font-medium text-[#ffffff] tracking-[-0.02em]">
              Formula Architecture
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-[8px] bg-[#012624] border border-[#707777]/30">
                <div className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#bbc7c6]">Base Rate</div>
                <div className="text-3xl font-matter font-medium text-[#fde9ff] tracking-[-0.04em] mt-1">R35</div>
                <p className="text-[10px] text-[#bbc7c6] mt-1">Covers first 3km & dispatch pickup.</p>
              </div>

              <div className="p-4 rounded-[8px] bg-[#012624] border border-[#707777]/30">
                <div className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#bbc7c6]">Per Kilometer</div>
                <div className="text-3xl font-matter font-medium text-[#ffffff] tracking-[-0.04em] mt-1">R8.50</div>
                <p className="text-[10px] text-[#bbc7c6] mt-1">Per km beyond initial 3km radius.</p>
              </div>

              <div className="p-4 rounded-[8px] bg-[#012624] border border-[#707777]/30">
                <div className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#bbc7c6]">Telemetry & POD</div>
                <div className="text-3xl font-matter font-medium text-[#cbfffc] tracking-[-0.04em] mt-1">FREE</div>
                <p className="text-[10px] text-[#bbc7c6] mt-1">Live tracking & photo POD included.</p>
              </div>
            </div>

            <div className="p-4 rounded-[8px] bg-[#011d1c] border border-[#707777]/20 text-xs font-matter text-[#bbc7c6] leading-[1.4]">
              <strong className="text-[#ffffff]">Fleet Efficiency:</strong> Lightweight 125cc motorcycles with zero parking delay and minimal fuel consumption mean faster deliveries and lower costs passed directly to you.
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 flex justify-center">
          <EstimateWidget />
        </div>

      </div>

      {/* Business Packages */}
      <div className="space-y-8 pt-8 border-t border-[#707777]/20">
        <div className="space-y-2">
          <div className="eyebrow-label text-[#edfffe]">MONTHLY MERCHANT PLANS</div>
          <h2 className="text-3xl font-matter font-medium text-[#ffffff] tracking-[-0.04em]">
            Enterprise Logistics Accounts
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {businessTiers.map((tier) => (
            <div
              key={tier.name}
              className={`rounded-[16px] p-8 flex flex-col justify-between ${
                tier.popular
                  ? 'bg-[#003734] border border-[#cbfffc]'
                  : 'bg-[#011d1c] border border-[#707777]/30'
              }`}
            >
              <div>
                <div className="flex justify-between items-center mb-2">
                  <h3 className="font-matter font-medium text-xl text-[#ffffff]">{tier.name}</h3>
                  {tier.popular && (
                    <span className="text-[9px] font-matter uppercase tracking-[0.12em] px-2 py-0.5 rounded-[4px] bg-[#012624] text-[#cbfffc] border border-[#00827c]">
                      MOST POPULAR
                    </span>
                  )}
                </div>

                <div className="mt-3 mb-2 flex items-baseline gap-1">
                  <span className="text-4xl font-matter font-medium text-[#fde9ff] tracking-[-0.04em]">{tier.price}</span>
                  <span className="text-xs text-[#bbc7c6] font-matter">{tier.period}</span>
                </div>
                <p className="text-xs font-matter text-[#bbc7c6] leading-[1.4] mb-6">{tier.desc}</p>

                <div className="space-y-2.5 mb-8">
                  {tier.features.map((f, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs font-matter text-[#bbc7c6]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#cbfffc]"></span>
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setCurrentTab('business')}
                className={tier.popular ? 'btn-aurora w-full' : 'btn-kelp w-full'}
              >
                <span>{tier.cta}</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
