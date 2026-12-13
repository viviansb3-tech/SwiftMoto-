import React from 'react';
import { useApp } from '../../context/AppContext';
import { BLOEM_SUBURBS } from '../../data/bloemfonteinData';
import { ArrowUpRight } from 'lucide-react';

export const Footer: React.FC = () => {
  const { setCurrentTab, setCurrentRole } = useApp();

  const handleLink = (tab: string, role?: string) => {
    if (role) {
      setCurrentRole(role as any);
    }
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#011d1c] text-[#bbc7c6] pt-24 pb-20 border-t border-[#707777]/20">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10">
        
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 pb-16 border-b border-[#707777]/20">
          
          {/* Brand Identity */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-[6px] bg-[#003734] border border-[#707777]/40 flex items-center justify-center text-[#ffffff]">
                <span className="font-matter font-medium text-sm tracking-tight text-[#cbfffc]">SM</span>
              </div>
              <span className="font-matter font-medium text-xl tracking-[-0.04em] text-[#ffffff]">
                SwiftMoto Express
              </span>
            </div>

            <p className="text-sm font-matter text-[#bbc7c6] leading-[1.4] max-w-sm">
              Rapid on-demand motorcycle courier logistics engineered specifically for Bloemfontein. Point-to-point delivery in 30–45 minutes across 14 Free State hubs.
            </p>

            <div className="pt-2 space-y-1.5 text-xs font-matter text-[#edfffe]">
              <div>Operating Hours: 07:00 – 22:00 Daily</div>
              <div>Dispatch Line: <span className="font-mono text-[#ffffff]">+27 51 400 2000</span></div>
              <div>Email: <span className="font-mono text-[#bbc7c6]">dispatch@swiftmoto.co.za</span></div>
            </div>
          </div>

          {/* Services */}
          <div>
            <div className="eyebrow-label text-[#edfffe] mb-4">
              SERVICES
            </div>
            <ul className="space-y-3 text-xs font-matter">
              <li>
                <button onClick={() => handleLink('services')} className="hover:text-[#ffffff] transition-colors text-left">
                  Standard Rapid Courier
                </button>
              </li>
              <li>
                <button onClick={() => handleLink('services')} className="hover:text-[#ffffff] transition-colors text-left">
                  Thermal Food Dispatch
                </button>
              </li>
              <li>
                <button onClick={() => handleLink('services')} className="hover:text-[#ffffff] transition-colors text-left">
                  Pharmacy Prescription Collection
                </button>
              </li>
              <li>
                <button onClick={() => handleLink('services')} className="hover:text-[#ffffff] transition-colors text-left">
                  Retail Click & Collect
                </button>
              </li>
              <li>
                <button onClick={() => handleLink('services')} className="hover:text-[#ffffff] transition-colors text-left">
                  Scheduled Batch Logistics
                </button>
              </li>
            </ul>
          </div>

          {/* Hubs */}
          <div>
            <div className="eyebrow-label text-[#edfffe] mb-4">
              BLOEMFONTEIN HUBS
            </div>
            <ul className="space-y-2 text-xs font-matter text-[#bbc7c6]">
              {BLOEM_SUBURBS.slice(0, 6).map(s => (
                <li key={s.id}>
                  <button onClick={() => handleLink('coverage')} className="hover:text-[#ffffff] transition-colors">
                    {s.name} ({s.zone})
                  </button>
                </li>
              ))}
              <li className="pt-1">
                <button onClick={() => handleLink('coverage')} className="text-[#cbfffc] hover:underline inline-flex items-center gap-1 font-medium">
                  <span>All 14 Suburbs</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              </li>
            </ul>
          </div>

          {/* Portals */}
          <div>
            <div className="eyebrow-label text-[#edfffe] mb-4">
              PORTALS & ACCESS
            </div>
            <ul className="space-y-3 text-xs font-matter">
              <li>
                <button onClick={() => handleLink('portal-customer', 'customer')} className="hover:text-[#ffffff] transition-colors flex items-center gap-1.5">
                  <span>Customer Portal</span>
                  <ArrowUpRight className="w-3 h-3 text-[#707777]" />
                </button>
              </li>
              <li>
                <button onClick={() => handleLink('portal-driver', 'driver')} className="hover:text-[#ffffff] transition-colors flex items-center gap-1.5">
                  <span>Driver Cockpit HUD</span>
                  <ArrowUpRight className="w-3 h-3 text-[#707777]" />
                </button>
              </li>
              <li>
                <button onClick={() => handleLink('portal-business', 'business')} className="hover:text-[#ffffff] transition-colors flex items-center gap-1.5">
                  <span>Merchant Portal</span>
                  <ArrowUpRight className="w-3 h-3 text-[#707777]" />
                </button>
              </li>
              <li>
                <button onClick={() => handleLink('driver-careers')} className="text-[#cbfffc] hover:underline transition-colors font-medium">
                  Apply as Rider
                </button>
              </li>
              <li>
                <button onClick={() => handleLink('help')} className="hover:text-[#ffffff] transition-colors">
                  Operations Desk
                </button>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-matter text-[#707777]">
          <div>
            © {new Date().getFullYear()} SwiftMoto Express (Pty) Ltd. Free State, South Africa.
          </div>

          <div className="flex flex-wrap gap-6 text-[#bbc7c6]">
            <button onClick={() => handleLink('help')} className="hover:text-[#ffffff] transition-colors">Terms of Terminal</button>
            <button onClick={() => handleLink('help')} className="hover:text-[#ffffff] transition-colors">Privacy Protocol</button>
            <button onClick={() => handleLink('help')} className="hover:text-[#ffffff] transition-colors">SLA Standards</button>
          </div>
        </div>

      </div>
    </footer>
  );
};
