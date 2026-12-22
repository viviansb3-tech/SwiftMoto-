import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { RoleSwitcher } from '../common/RoleSwitcher';
import { Menu, X, ArrowUpRight, LogOut } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { currentTab, setCurrentTab, isAuthenticated, authUser, logoutUser } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { id: 'home', label: 'HOME' },
    { id: 'order-wizard', label: 'BOOK TAXI' },
    { id: 'tracking', label: 'LIVE RIDE' },
    { id: 'portal-customer', label: 'PASSENGER' },
    { id: 'portal-driver', label: 'DRIVER' },
  ];

  const handleNavClick = (tabId: string) => {
    setCurrentTab(tabId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-[1100] bg-[#012624]/95 backdrop-blur-md border-b border-[#707777]/20 transition-all">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-3">
        
        {/* Brand Wordmark (Matter 500 White) */}
        <div 
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-2.5 cursor-pointer select-none flex-shrink-0"
        >
          <div className="w-8 h-8 rounded-[6px] bg-[#003734] border border-[#707777]/40 flex items-center justify-center text-[#ffffff]">
            <span className="font-matter font-medium text-sm tracking-tight text-[#cbfffc]">SM</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-matter font-medium text-lg tracking-[-0.04em] text-[#ffffff] whitespace-nowrap">
              SwiftMoto Taxi
            </span>
            <span className="hidden 2xl:inline font-matter text-[10px] uppercase tracking-[0.15em] text-[#bbc7c6] border border-[#707777]/30 px-1.5 py-0.5 rounded-[4px]">
              TAXI
            </span>
          </div>
        </div>

        {/* Desktop Ghost Navigation Links */}
        <nav className="hidden lg:flex items-center gap-3.5 xl:gap-5 flex-shrink-0">
          {navLinks.map((link) => {
            const isActive = currentTab === link.id;
            return (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`nav-link-ghost text-[11px] xl:text-[12px] uppercase tracking-[0.1em] font-matter whitespace-nowrap transition-colors ${
                  isActive ? 'text-[#ffffff] font-medium' : 'text-[#bbc7c6]'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Right Actions: RoleSwitcher & Signature Aurora CTA Button */}
        <div className="hidden lg:flex items-center gap-2.5 flex-shrink-0">
          <RoleSwitcher />

          {isAuthenticated && authUser ? (
            <button
              type="button"
              onClick={logoutUser}
              className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.1em] text-[#cbfffc] hover:text-[#ffffff] px-2 py-1 font-matter whitespace-nowrap transition-colors"
              title={`Signed in as ${authUser.email}`}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              onClick={() => handleNavClick('signin')}
              className="text-[11px] uppercase tracking-[0.1em] text-[#bbc7c6] hover:text-[#ffffff] px-2 py-1 font-matter whitespace-nowrap transition-colors"
            >
              Setup / Sign In
            </button>
          )}

          <button
            onClick={() => handleNavClick('order-wizard')}
            className="btn-aurora !py-2 !px-3.5 text-xs whitespace-nowrap"
          >
            <span>Book Taxi</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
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
