import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { EstimateWidget } from '../components/common/EstimateWidget';
import { BloemfonteinMap } from '../components/common/BloemfonteinMap';
import { ParticleSphere } from '../components/common/ParticleSphere';
import { MolecularGraphic } from '../components/common/MolecularGraphic';
import { BLOEM_SUBURBS, FAQ_ITEMS } from '../data/bloemfonteinData';
import { 
  ArrowUpRight, 
  ChevronDown, 
  ChevronUp, 
  Search,
  CheckCircle2
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const { setCurrentTab, setSelectedTrackingId, drivers, userLocation } = useApp();
  const [trackingInput, setTrackingInput] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [coverageSearch, setCoverageSearch] = useState('');
  const [coverageResult, setCoverageResult] = useState<{ covered: boolean; name?: string; zone?: string } | null>(null);

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackingInput.trim()) return;
    setSelectedTrackingId(trackingInput.trim());
    setCurrentTab('tracking');
  };

  const handleCoverageCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!coverageSearch.trim()) return;
    const match = BLOEM_SUBURBS.find(s => 
      s.name.toLowerCase().includes(coverageSearch.toLowerCase().trim())
    );
    if (match) {
      setCoverageResult({ covered: true, name: match.name, zone: match.zone });
    } else {
      setCoverageResult({ covered: false });
    }
  };

  return (
    <div className="space-y-24 pb-24">
      
      {/* 1. HERO SECTION — Centered Text Stack with Bioluminescent Particle Sphere */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28">
        
        {/* Background Rotating 3D Particle Sphere */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-40 lg:opacity-60 -z-0">
          <ParticleSphere size={640} />
        </div>

        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 relative z-10">
          
          <div className="max-w-4xl mx-auto text-center space-y-8">
            
            {/* Eyebrow Label */}
            <div className="flex justify-center">
              <span className="eyebrow-label text-[#edfffe] bg-[#003734]/80 border border-[#707777]/30 px-3.5 py-1.5 rounded-[6px]">
                AUTOMATED TAXI NETWORK • BLOEMFONTEIN
              </span>
            </div>

            {/* Hero Headline (61-96px Matter 500, line-height 1.0, tracking -0.04em) */}
            <h1 className="text-5xl sm:text-7xl lg:text-[86px] font-matter font-medium text-[#ffffff] tracking-[-0.046em] leading-[1.0]">
              Your taxi, <br />
              on your terms.
            </h1>

            {/* Subtext (16px Matter 400, Silver Mist, centered narrow column) */}
            <p className="text-base sm:text-lg font-matter font-normal text-[#bbc7c6] leading-[1.4] max-w-xl mx-auto">
              Automated passenger &amp; driver taxi platform with <strong className="text-[#ffffff] font-medium">comfort-tiered vehicles</strong>, optional <strong className="text-[#ffffff] font-medium">women-only rides</strong>, in-app driver payments, and live Waze navigation.
            </p>

            {/* Action Triggers */}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <button
                onClick={() => setCurrentTab('order-wizard')}
                className="btn-aurora"
              >
                <span>Book a Taxi</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => setCurrentTab('signin')}
                className="btn-kelp"
              >
                <span>Driver / Passenger Setup</span>
                <ArrowUpRight className="w-4 h-4 text-[#bbc7c6]" />
              </button>
            </div>

            {/* Tracking Search Input Bar */}
            <form onSubmit={handleTrackSubmit} className="pt-4 max-w-md mx-auto">
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={trackingInput}
                  onChange={(e) => setTrackingInput(e.target.value)}
                  placeholder="Enter Tracking ID (e.g. SM-8841-BFN)..."
                  className="w-full pl-4 pr-24 py-3 bg-[#003734] border border-[#707777]/40 rounded-[6px] text-xs font-mono text-[#ffffff] focus:outline-none focus:border-[#cbfffc]"
                />
                <button
                  type="submit"
                  className="absolute right-1 px-3 py-2 bg-[#012624] text-[#ffffff] text-xs font-matter uppercase tracking-[0.08em] rounded-[4px] border border-[#707777]/40 hover:bg-[#00827c] transition-colors"
                >
                  TRACK
                </button>
              </div>
            </form>

          </div>

        </div>
      </section>

      {/* 2. STATISTICS COUNTER SECTION — 3 Columns with Lavender Phosphor #fde9ff numbers */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10">
        <div className="card-deep grid grid-cols-1 md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-[#707777]/20">
          
          <div className="p-4 space-y-2">
            <div className="text-6xl sm:text-7xl lg:text-[86px] font-matter font-medium text-[#fde9ff] tracking-[-0.046em] leading-[1.0]">
              8m
            </div>
            <div className="text-xs font-matter font-normal uppercase tracking-[0.12em] text-[#edfffe]">
              Average Driver Pickup ETA
            </div>
          </div>

          <div className="p-4 space-y-2">
            <div className="text-6xl sm:text-7xl lg:text-[86px] font-matter font-medium text-[#fde9ff] tracking-[-0.046em] leading-[1.0]">
              5★
            </div>
            <div className="text-xs font-matter font-normal uppercase tracking-[0.12em] text-[#edfffe]">
              Driver &amp; Passenger Profile Ratings
            </div>
          </div>

          <div className="p-4 space-y-2">
            <div className="text-6xl sm:text-7xl lg:text-[86px] font-matter font-medium text-[#fde9ff] tracking-[-0.046em] leading-[1.0]">
              14
            </div>
            <div className="text-xs font-matter font-normal uppercase tracking-[0.12em] text-[#edfffe]">
              Bloemfontein Taxi Coverage Zones
            </div>
          </div>

        </div>
      </section>

      {/* 3. EXPLORE / SERVICES SECTION — Asymmetric Two-Column Layout */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 space-y-10">
        
        <div className="space-y-3">
          <div className="eyebrow-label text-[#edfffe]">
            COMFORT &amp; SAFETY TIERS
          </div>
          <h2 className="text-3xl sm:text-4xl font-matter font-medium text-[#ffffff] tracking-[-0.04em]">
            Automated Taxi Rides Built Around Comfort &amp; Trust
          </h2>
          <p className="text-base font-matter text-[#bbc7c6] max-w-xl">
            Inspect your driver&apos;s profile and car comfort tier before paying in-app, with optional women-only driver matching.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Stacked Feature Cards & Rows */}
          <div className="lg:col-span-7 space-y-4">
            
            {/* Card 1: Standard Taxi */}
            <div className="card-kelp border border-transparent hover:border-[#00827c] transition-colors flex items-start justify-between gap-4">
              <div className="space-y-3 flex-1">
                <div className="text-[10px] font-matter uppercase tracking-[0.15em] text-[#cbfffc]">
                  1.0X BASE FARE
                </div>
                <h3 className="font-matter font-medium text-2xl sm:text-3xl text-[#ffffff] tracking-[-0.02em]">
                  Standard City Taxi
                </h3>
                <p className="text-sm font-matter text-[#bbc7c6] leading-[1.4]">
                  Reliable, clean everyday sedans for quick Bloemfontein point-to-point rides with live Waze routing and Resend OTP verification.
                </p>
                <div className="text-xs font-matter text-[#edfffe] pt-1">
                  Starting at <strong className="text-[#ffffff]">R35.00</strong> (First 3km included)
                </div>
              </div>
              <button 
                onClick={() => setCurrentTab('order-wizard')}
                className="btn-arrow-icon"
                title="Book Standard Taxi"
              >
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>

            {/* Card 2: Comfort AC */}
            <div className="card-feature-row border border-transparent hover:border-[#00827c] transition-colors flex items-start justify-between gap-4">
              <div className="space-y-2 flex-1">
                <div className="text-[10px] font-matter uppercase tracking-[0.15em] text-[#bbc7c6]">
                  1.35X COMFORT TIER
                </div>
                <h3 className="font-matter font-medium text-2xl text-[#ffffff] tracking-[-0.02em]">
                  Comfort AC Cabin
                </h3>
                <p className="text-sm font-matter text-[#bbc7c6] leading-[1.4]">
                  Spacious legroom, climate-controlled cabins, and 4.7★+ comfort-rated vehicles for 1–4 passengers.
                </p>
              </div>
              <button 
                onClick={() => setCurrentTab('order-wizard')}
                className="btn-arrow-icon"
                title="Book Comfort Taxi"
              >
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>

            {/* Card 3: Top-Rated Executive */}
            <div className="card-feature-row border border-transparent hover:border-[#00827c] transition-colors flex items-start justify-between gap-4">
              <div className="space-y-2 flex-1">
                <div className="text-[10px] font-matter uppercase tracking-[0.15em] text-[#bbc7c6]">
                  1.75X TOP-RATED COMFORT
                </div>
                <h3 className="font-matter font-medium text-2xl text-[#ffffff] tracking-[-0.02em]">
                  Top-Rated Executive
                </h3>
                <p className="text-sm font-matter text-[#bbc7c6] leading-[1.4]">
                  Premium SUVs and executive sedans with top-rated comfort interiors, encrypted in-app calling, and priority pickup.
                </p>
              </div>
              <button 
                onClick={() => setCurrentTab('order-wizard')}
                className="btn-arrow-icon"
                title="Book Executive Taxi"
              >
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>

            {/* Card 4: Women-Only Rides */}
            <div className="card-kelp border border-transparent hover:border-[#00827c] transition-colors flex items-start justify-between gap-4">
              <div className="space-y-2 flex-1">
                <div className="text-[10px] font-matter uppercase tracking-[0.15em] text-[#cbfffc]">
                  SAFETY-FIRST MATCHING
                </div>
                <h3 className="font-matter font-medium text-2xl text-[#ffffff] tracking-[-0.02em]">
                  Women-Only Taxi Mode
                </h3>
                <p className="text-sm font-matter text-[#bbc7c6] leading-[1.4]">
                  Female drivers can enable Women-Only Mode so only women passengers can request them, with full rights to reject male companions or set custom fares.
                </p>
              </div>
              <button 
                onClick={() => setCurrentTab('signin')}
                className="btn-arrow-icon"
                title="Set Up Driver or Passenger Profile"
              >
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>

          </div>

          {/* Right Column: Geometric Molecular Diagram Illustration */}
          <div className="lg:col-span-5 card-deep flex flex-col items-center justify-center p-8 space-y-6">
            <div className="eyebrow-label text-[#edfffe] text-center">
              DISPATCH TOPOLOGY RADAR
            </div>
            <MolecularGraphic />
            <div className="text-center space-y-2 max-w-xs">
              <div className="text-sm font-matter text-[#ffffff] font-medium">14 Interconnected Suburb Hubs</div>
              <p className="text-xs font-matter text-[#bbc7c6]">
                Automated geospatial routing pairs each booking with the nearest active rider in real-time.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* 4. FARE ESTIMATOR & RADAR MAP */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          <div className="lg:col-span-5">
            <EstimateWidget />
          </div>

          <div className="lg:col-span-7 card-deep p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="eyebrow-label text-[#edfffe]">LIVE RADAR FEED</div>
                <h3 className="font-matter font-medium text-xl text-[#ffffff]">Bloemfontein Spatial Grid</h3>
              </div>
              <span className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#cbfffc]">
                ACTIVE TELEMETRY
              </span>
            </div>

            <BloemfonteinMap height="400px" drivers={drivers} userLocation={userLocation} />
          </div>

        </div>
      </section>

      {/* 5. COVERAGE VERIFIER SECTION */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10">
        <div className="card-kelp p-8 sm:p-12 space-y-6">
          <div className="max-w-2xl space-y-2">
            <div className="eyebrow-label text-[#edfffe]">PERIMETER CHECKER</div>
            <h2 className="text-3xl font-matter font-medium text-[#ffffff] tracking-[-0.04em]">
              Verify Suburb Coverage & ETA
            </h2>
            <p className="text-sm font-matter text-[#bbc7c6]">
              Check your exact street address or suburb across the Bloemfontein metropolitan area.
            </p>
          </div>

          <form onSubmit={handleCoverageCheck} className="max-w-xl flex gap-2">
            <input
              type="text"
              value={coverageSearch}
              onChange={(e) => setCoverageSearch(e.target.value)}
              placeholder="Enter suburb (e.g. Universitas, Westdene, Dan Pienaar)..."
              className="flex-1 px-4 py-3 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs font-matter text-[#ffffff] focus:outline-none focus:border-[#cbfffc]"
            />
            <button
              type="submit"
              className="btn-aurora py-3 px-6"
            >
              Verify
            </button>
          </form>

          {coverageResult && (
            <div className={`p-4 rounded-[6px] text-xs font-matter max-w-xl ${
              coverageResult.covered 
                ? 'bg-[#012624] text-[#cbfffc] border border-[#00827c]' 
                : 'bg-[#012624] text-[#fde9ff] border border-[#707777]'
            }`}>
              {coverageResult.covered ? (
                <div>
                  <strong>{coverageResult.name} ({coverageResult.zone} Hub)</strong> is within our active 30–45 minute rapid dispatch corridor.
                </div>
              ) : (
                <div>
                  Location is currently beyond the standard perimeter. Special dispatch may be coordinated via operations desk.
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 6. FAQ ACCORDION SECTION */}
      <section className="max-w-3xl mx-auto px-6 sm:px-10 space-y-6">
        <div className="text-center space-y-2">
          <div className="eyebrow-label text-[#edfffe] justify-center">KNOWLEDGE BASE</div>
          <h2 className="text-3xl font-matter font-medium text-[#ffffff] tracking-[-0.04em]">
            Frequently Answered Questions
          </h2>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="bg-[#003734] rounded-[16px] overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 hover:bg-[#004d49]/50"
                >
                  <span className="font-matter font-medium text-sm text-[#ffffff]">{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-[#cbfffc] flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#bbc7c6] flex-shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="swift-slide-up px-5 pb-5 text-xs font-matter text-[#bbc7c6] leading-[1.4] border-t border-[#707777]/20 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

    </div>
  );
};
