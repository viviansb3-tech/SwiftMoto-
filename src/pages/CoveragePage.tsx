import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { BloemfonteinMap } from '../components/common/BloemfonteinMap';
import { BLOEM_SUBURBS } from '../data/bloemfonteinData';
import { ArrowUpRight } from 'lucide-react';

export const CoveragePage: React.FC = () => {
  const { setCurrentTab, drivers } = useApp();
  const [selectedSuburb, setSelectedSuburb] = useState<string | null>('Westdene');
  const [searchQuery, setSearchQuery] = useState('');
  const [addressLookup, setAddressLookup] = useState<{ status: 'idle' | 'found' | 'outside'; details?: string }>({ status: 'idle' });

  const activeSuburbObj = BLOEM_SUBURBS.find(s => s.name.toLowerCase() === (selectedSuburb || '').toLowerCase());

  const handleAddressCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    const matched = BLOEM_SUBURBS.find(s => 
      s.name.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
      searchQuery.toLowerCase().includes(s.name.toLowerCase())
    );

    if (matched) {
      setSelectedSuburb(matched.name);
      setAddressLookup({
        status: 'found',
        details: `✓ Located in ${matched.name} (${matched.zone} Hub). Target dispatch time: ~${matched.baseEtaMinutes} mins.`
      });
    } else {
      setAddressLookup({
        status: 'outside',
        details: `Location is outside our primary perimeter. Special dispatch may be coordinated via operations desk.`
      });
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-16 space-y-12">
      
      <div className="space-y-3 max-w-2xl">
        <div className="eyebrow-label text-[#edfffe]">SPATIAL GRID</div>
        <h1 className="text-4xl sm:text-5xl font-matter font-medium text-[#ffffff] tracking-[-0.04em]">
          Coverage Hubs
        </h1>
        <p className="text-base font-matter text-[#bbc7c6]">
          SwiftMoto riders are stationed across central, northern, and western Bloemfontein corridors.
        </p>
      </div>

      {/* Address Checker Form */}
      <div className="card-kelp max-w-2xl space-y-4">
        <div className="eyebrow-label text-[#edfffe]">VERIFY EXACT LOCATION</div>
        <form onSubmit={handleAddressCheck} className="flex gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="e.g. 12 Nelson Mandela Dr, Universitas..."
            className="flex-1 px-4 py-3 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs font-matter text-[#ffffff] focus:outline-none focus:border-[#cbfffc]"
          />
          <button
            type="submit"
            className="btn-aurora py-3 px-6"
          >
            Check
          </button>
        </form>

        {addressLookup.status !== 'idle' && (
          <div className={`p-3.5 rounded-[6px] text-xs font-matter ${
            addressLookup.status === 'found'
              ? 'bg-[#012624] text-[#cbfffc] border border-[#00827c]'
              : 'bg-[#012624] text-[#fde9ff] border border-[#707777]'
          }`}>
            {addressLookup.details}
          </div>
        )}
      </div>

      {/* Map & Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Suburbs List */}
        <div className="lg:col-span-5 space-y-4">
          <div className="card-deep space-y-4">
            <div className="flex items-center justify-between border-b border-[#707777]/30 pb-3">
              <div className="eyebrow-label text-[#edfffe]">SUPPORTED HUBS ({BLOEM_SUBURBS.length})</div>
              <span className="text-[10px] font-mono text-[#cbfffc]">ONLINE</span>
            </div>

            <div className="space-y-1.5 max-h-[440px] overflow-y-auto pr-1">
              {BLOEM_SUBURBS.map((sub) => {
                const isSelected = selectedSuburb?.toLowerCase() === sub.name.toLowerCase();
                return (
                  <button
                    key={sub.id}
                    onClick={() => setSelectedSuburb(sub.name)}
                    className={`w-full p-3 rounded-[6px] text-left transition-colors flex items-center justify-between border ${
                      isSelected
                        ? 'border-[#cbfffc] bg-[#003734] text-[#ffffff] font-medium'
                        : 'border-transparent bg-[#012624]/60 hover:bg-[#003734]/40 text-[#bbc7c6]'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-matter text-[#ffffff]">{sub.name}</div>
                      <div className="text-[10px] text-[#bbc7c6]">{sub.zone} Zone • {sub.distanceKmFromCenter}km from CBD</div>
                    </div>

                    <div className="text-right font-mono text-xs text-[#fde9ff]">
                      ~{sub.baseEtaMinutes}m
                    </div>
                  </button>
                );
              })}
            </div>

            {activeSuburbObj && (
              <div className="pt-3 border-t border-[#707777]/20">
                <button
                  onClick={() => setCurrentTab('order-wizard')}
                  className="w-full btn-aurora"
                >
                  <span>Request Pickup in {activeSuburbObj.name}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Map */}
        <div className="lg:col-span-7 card-deep p-6 space-y-3">
          <div className="flex items-center justify-between">
            <div className="eyebrow-label text-[#edfffe]">BLOEMFONTEIN RADAR</div>
            <span className="text-[10px] font-mono text-[#bbc7c6]">Click hub for details</span>
          </div>

          <BloemfonteinMap 
            height="520px" 
            selectedSuburb={selectedSuburb} 
            drivers={drivers}
            showAllSuburbs={true}
          />
        </div>

      </div>

    </div>
  );
};
