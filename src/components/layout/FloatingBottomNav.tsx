import React from 'react';
import { useApp } from '../../context/AppContext';
import { Home, Car, Navigation, User, ShieldCheck } from 'lucide-react';

export const FloatingBottomNav: React.FC = () => {
  const { currentTab, setCurrentTab } = useApp();

  const items = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'order-wizard', label: 'Book', icon: Car },
    { id: 'tracking', label: 'Live', icon: Navigation },
    { id: 'portal-customer', label: 'Passenger', icon: User },
    { id: 'portal-driver', label: 'Driver', icon: ShieldCheck },
  ];

  return (
    <nav
      aria-label="App Bottom Navigation"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[1100] w-[calc(100vw-1.5rem)] max-w-lg bg-white border border-zinc-300 rounded-2xl p-1.5 flex items-center justify-between gap-1"
    >
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = currentTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => setCurrentTab(item.id)}
            className={`flex-1 min-h-[48px] px-2 py-2 rounded-xl flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 text-[11px] font-matter font-medium transition-colors ${
              isActive
                ? 'bg-black text-white'
                : 'bg-white text-zinc-700 hover:bg-zinc-100 hover:text-black'
            }`}
          >
            <Icon className={`w-4 h-4 ${isActive ? 'text-green-400' : 'text-zinc-700'}`} />
            <span className="truncate">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
