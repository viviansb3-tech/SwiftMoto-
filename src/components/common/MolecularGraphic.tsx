import React from 'react';

interface MolecularGraphicProps {
  className?: string;
}

export const MolecularGraphic: React.FC<MolecularGraphicProps> = ({ className = '' }) => {
  return (
    <div className={`relative flex items-center justify-center p-8 select-none pointer-events-none ${className}`}>
      <svg 
        viewBox="0 0 400 400" 
        className="w-full max-w-[380px] h-auto overflow-visible"
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Connector Lines */}
        <line x1="200" y1="80" x2="110" y2="170" stroke="#707777" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />
        <line x1="200" y1="80" x2="290" y2="170" stroke="#707777" strokeWidth="1" opacity="0.7" />
        <line x1="110" y1="170" x2="110" y2="280" stroke="#707777" strokeWidth="1" opacity="0.7" />
        <line x1="290" y1="170" x2="290" y2="280" stroke="#707777" strokeWidth="1" strokeDasharray="4 4" opacity="0.6" />
        <line x1="110" y1="280" x2="200" y2="340" stroke="#707777" strokeWidth="1" opacity="0.7" />
        <line x1="290" y1="280" x2="200" y2="340" stroke="#707777" strokeWidth="1" opacity="0.7" />
        <line x1="200" y1="80" x2="200" y2="340" stroke="#707777" strokeWidth="1" opacity="0.3" />
        <line x1="110" y1="170" x2="290" y2="170" stroke="#707777" strokeWidth="1" opacity="0.4" />
        <line x1="110" y1="280" x2="290" y2="280" stroke="#707777" strokeWidth="1" opacity="0.4" />
        
        {/* Ambient Ring */}
        <circle cx="200" cy="200" r="140" stroke="rgba(0, 130, 124, 0.25)" strokeWidth="1" />
        <circle cx="200" cy="200" r="80" stroke="rgba(203, 255, 252, 0.15)" strokeWidth="1" />

        {/* Nodes */}
        {/* Top Node */}
        <circle cx="200" cy="80" r="8" fill="#012624" stroke="#ffffff" strokeWidth="2" />
        <circle cx="200" cy="80" r="3" fill="#cbfffc" />

        {/* Left Upper Node */}
        <circle cx="110" cy="170" r="6" fill="#012624" stroke="#bbc7c6" strokeWidth="1.5" />
        <circle cx="110" cy="170" r="2" fill="#ffffff" />

        {/* Right Upper Node */}
        <circle cx="290" cy="170" r="10" fill="#003734" stroke="#ffffff" strokeWidth="2" />
        <circle cx="290" cy="170" r="4" fill="#fde9ff" />

        {/* Center Core Node */}
        <circle cx="200" cy="210" r="14" fill="#011d1c" stroke="#00827c" strokeWidth="2" />
        <circle cx="200" cy="210" r="5" fill="#ffffff" />

        {/* Left Lower Node */}
        <circle cx="110" cy="280" r="7" fill="#012624" stroke="#bbc7c6" strokeWidth="1.5" />

        {/* Right Lower Node */}
        <circle cx="290" cy="280" r="8" fill="#003734" stroke="#cbfffc" strokeWidth="1.5" />
        <circle cx="290" cy="280" r="2.5" fill="#cbfffc" />

        {/* Bottom Node */}
        <circle cx="200" cy="340" r="9" fill="#012624" stroke="#ffffff" strokeWidth="2" />
        <circle cx="200" cy="340" r="3" fill="#fde9ff" />

        {/* Satellite decorative points */}
        <circle cx="60" cy="220" r="3" fill="#707777" opacity="0.6" />
        <circle cx="340" cy="130" r="4" fill="#707777" opacity="0.6" />
        <circle cx="250" cy="40" r="2.5" fill="#cbfffc" opacity="0.8" />
        <line x1="200" y1="80" x2="250" y2="40" stroke="#707777" strokeWidth="1" strokeDasharray="2 2" opacity="0.4" />
      </svg>
    </div>
  );
};
