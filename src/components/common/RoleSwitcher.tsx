import React from 'react';
import { useApp } from '../../context/AppContext';
import { Role } from '../../types';
import { Globe, Users, Bike, Briefcase, ShieldAlert } from 'lucide-react';

export const RoleSwitcher: React.FC = () => {
  const { currentRole, setCurrentRole, setCurrentTab } = useApp();

  const roles: { role: Role; label: string; icon: any; targetTab: string }[] = [
    { role: 'guest', label: 'Public', icon: Globe, targetTab: 'home' },
    { role: 'customer', label: 'Customer', icon: Users, targetTab: 'portal-customer' },
    { role: 'driver', label: 'Driver HUD', icon: Bike, targetTab: 'portal-driver' },
    { role: 'business', label: 'Merchant', icon: Briefcase, targetTab: 'portal-business' },
    { role: 'management', label: 'Dispatch', icon: ShieldAlert, targetTab: 'portal-management' },
  ];

  const handleRoleSelect = (r: Role, targetTab: string) => {
    setCurrentRole(r);
    setCurrentTab(targetTab);
  };

  return (
    <div className="bg-[#003734] border border-[#707777]/30 px-2 py-1 rounded-[6px] flex items-center gap-1 text-xs">
      <span className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#bbc7c6] px-1.5 hidden sm:inline">
        PORTAL:
      </span>
      <div className="flex items-center gap-1">
        {roles.map((item) => {
          const Icon = item.icon;
          const isActive = currentRole === item.role;
          return (
            <button
              key={item.role}
              onClick={() => handleRoleSelect(item.role, item.targetTab)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] text-[11px] font-matter tracking-[0.05em] uppercase transition-colors ${
                isActive
                  ? 'bg-[linear-gradient(90deg,rgb(203,255,252)_0%,rgb(237,255,254)_26.25%,rgb(255,253,250)_47.57%,rgb(250,209,255)_88.96%)] text-[#012624] font-medium'
                  : 'text-[#bbc7c6] hover:text-[#ffffff] hover:bg-[#012624]'
              }`}
              title={`Switch to ${item.label}`}
            >
              <Icon className="w-3 h-3" />
              <span className="hidden md:inline">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
