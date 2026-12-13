import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { RoleSwitcher } from '../common/RoleSwitcher';
import { Menu, X, ArrowUpRight } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { currentTab, setCurrentTab } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { id: 'home', label: 'HOME' },
    { id: 'services', label: 'SERVICES' },
    { id: 'pricing', label: 'PRICING' },
    { id: 'coverage', label: 'COVERAGE' },
    { id: 'business', label: 'MERCHANTS' },
    { id: 'tracking', label: 'TERMINAL' },
  ];

  const handleNavClick = (tabId: string) => {
    setCurrentTab(tabId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-[#012624]/90 backdrop-blur-md border-b border-[#707777]/20 transition-all">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 h-20 flex items-center justify-between">
        
        {/* Brand Wordmark (Matter 500 White) */}
        <div 
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-3 cursor-pointer select-none"
        >
          <div className="w-8 h-8 rounded-[6px] bg-[#003734] border border-[#707777]/40 flex items-center justify-center text-[#ffffff]">
            <span className="font-matter font-medium text-sm tracking-tight text-[#cbfffc]">SM</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-matter font-medium text-lg tracking-[-0.04em] text-[#ffffff]">
                SwiftMoto
              </span>
              <span className="font-matter text-[10px] uppercase tracking-[0.15em] text-[#bbc7c6] border border-[#707777]/30 px-1.5 py-0.5 rounded-[4px]">
                TERMINAL
              </span>
            </div>
          </div>
        </div>

        {/* Desktop Ghost Navigation Links */}
        <nav className="hidden lg:flex items-center gap-6">
          {navLinks.map((link) => {
            const isActive = currentTab === link.id;
            return (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`nav-link-ghost text-[12px] uppercase tracking-[0.12em] font-matter transition-colors ${
                  isActive ? 'text-[#ffffff] font-medium' : 'text-[#bbc7c6]'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Right Actions: RoleSwitcher & Signature Aurora CTA Button */}
        <div className="hidden sm:flex items-center gap-4">
          <div className="hidden xl:block">
            <RoleSwitcher />
          </div>

          <button
            onClick={() => handleNavClick('signin')}
            className="text-xs uppercase tracking-[0.12em] text-[#bbc7c6] hover:text-[#ffffff] px-2 py-1 font-matter transition-colors"
          >
            Sign In
          </button>

          <button
            onClick={() => handleNavClick('order-wizard')}
            className="btn-aurora"
          >
            <span>Request Dispatch</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        {/* Mobile Toggle */}
        <div className="flex items-center gap-3 lg:hidden">
          <button
            onClick={() => handleNavClick('order-wizard')}
            className="btn-aurora py-2 px-3 text-xs"
          >
            Dispatch
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-[#ffffff] hover:bg-[#003734] rounded-[6px]"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#011d1c] border-b border-[#707777]/30 px-6 py-6 space-y-4">
          <div className="mb-4">
            <RoleSwitcher />
          </div>
          <div className="grid grid-cols-2 gap-2">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`py-3 px-4 rounded-[6px] text-left text-xs uppercase tracking-[0.12em] font-matter ${
                  currentTab === link.id
                    ? 'bg-[#003734] text-[#ffffff] font-medium'
                    : 'text-[#bbc7c6] hover:bg-[#003734]'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>

          <div className="pt-4 border-t border-[#707777]/20 flex flex-col gap-2">
            <button
              onClick={() => handleNavClick('signin')}
              className="w-full py-3 bg-[#003734] text-[#ffffff] text-xs font-matter uppercase tracking-[0.12em] rounded-[6px] text-center"
            >
              Sign In to Portal
            </button>
            <button
              onClick={() => handleNavClick('order-wizard')}
              className="w-full btn-aurora"
            >
              Start New Dispatch
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
