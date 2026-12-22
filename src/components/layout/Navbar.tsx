import React from 'react';
import { useApp } from '../../context/AppContext';
import { RoleSwitcher } from '../common/RoleSwitcher';
import { ArrowUpRight, LogOut } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { setCurrentTab, isAuthenticated, authUser, logoutUser } = useApp();

  return (
    <header className="sticky top-0 z-[1100] bg-white/95 backdrop-blur-md border-b border-zinc-200 transition-all">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-3">
        {/* Brand Wordmark */}
        <button
          type="button"
          onClick={() => setCurrentTab('home')}
          className="flex items-center gap-2.5 cursor-pointer select-none flex-shrink-0 text-left"
        >
          <div className="w-10 h-10 rounded-xl bg-black text-white flex items-center justify-center">
            <span className="font-matter font-semibold text-sm tracking-tight text-white">SM</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-matter font-semibold text-lg tracking-tight text-black whitespace-nowrap">
              SwiftMoto Taxi
            </span>
            <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-widest text-green-700 bg-green-50 border border-green-600/40 px-2 py-0.5 rounded-md">
              APP
            </span>
          </div>
        </button>

        {/* Right Actions: RoleSwitcher, Auth & Dominant Black CTA */}
        <div className="flex items-center gap-2.5 flex-shrink-0">
          <div className="hidden md:block">
            <RoleSwitcher />
          </div>

          {isAuthenticated && authUser ? (
            <button
              type="button"
              onClick={logoutUser}
              className="btn-kelp !py-2 !px-3.5 text-xs whitespace-nowrap"
              title={`Signed in as ${authUser.email}`}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCurrentTab('signin')}
              className="btn-kelp !py-2 !px-3.5 text-xs whitespace-nowrap"
            >
              <span>Sign In</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setCurrentTab('order-wizard')}
            className="btn-aurora !py-2 !px-4 text-xs whitespace-nowrap"
          >
            <span>Book Ride</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
