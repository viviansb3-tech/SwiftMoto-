import React from 'react';
import { useApp } from '../../context/AppContext';
import { Role } from '../../types';
import { Globe, Users, Bike, Briefcase, ShieldAlert } from 'lucide-react';

export const RoleSwitcher: React.FC = () => {
  const { currentRole, setCurrentRole, setCurrentTab } = useApp();

  const roles: { role: Role; label: string; icon: any; targetTab: string }[] = [
    { role: 'guest', label: 'Public', icon: Globe, targetTab: 'home' },
    { role: 'customer', label: 'Passenger', icon: Users, targetTab: 'portal-customer' },
    { role: 'driver', label: 'Driver', icon: Bike, targetTab: 'portal-driver' },
    { role: 'management', label: 'Dispatch', icon: ShieldAlert, targetTab: 'portal-management' },
  ];

  const handleRoleSelect = (r: Role, targetTab: string) => {
    setCurrentRole(r);
    setCurrentTab(targetTab);
  };

  return (
    <div className="bg-zinc-100 border border-zinc-300 px-1.5 py-1 rounded-xl flex items-center gap-1 text-xs flex-shrink-0">
      <div className="flex items-center gap-1">
        {roles.map((item) => {
          const Icon = item.icon;
          const isActive = currentRole === item.role;
          return (
            <button
              key={item.role}
              onClick={() => handleRoleSelect(item.role, item.targetTab)}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-matter tracking-[0.04em] uppercase whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-black text-white font-semibold'
                  : 'text-zinc-700 hover:text-black hover:bg-white'
              }`}
              title={`Switch to ${item.label}`}
            >
              <Icon className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="hidden 2xl:inline">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
