import React, { useEffect, useState } from 'react';
import { useApp } from './context/AppContext';
import { Navbar } from './components/layout/Navbar';
import { FloatingBottomNav } from './components/layout/FloatingBottomNav';
import { WebsiteDownloadGate } from './components/layout/WebsiteDownloadGate';

// Pages
import { HomePage } from './pages/HomePage';
import { ServicesPage } from './pages/ServicesPage';
import { PricingPage } from './pages/PricingPage';
import { CoveragePage } from './pages/CoveragePage';
import { LiveTrackingPage } from './pages/LiveTrackingPage';
import { OrderWizardPage } from './pages/OrderWizardPage';
import { BusinessSolutionsPage } from './pages/BusinessSolutionsPage';
import { DriverCareersPage } from './pages/DriverCareersPage';
import { AboutUsPage } from './pages/AboutUsPage';
import { HelpCenterPage } from './pages/HelpCenterPage';
import { SignInPage } from './pages/SignInPage';

// Portals
import { CustomerPortal } from './pages/portals/CustomerPortal';
import { DriverPortal } from './pages/portals/DriverPortal';
import { BusinessPortal } from './pages/portals/BusinessPortal';
import { ManagementPortal } from './pages/portals/ManagementPortal';

import { SwiftMotoNotificationCenter } from './components/common/SwiftMotoNotificationCenter';
import { EncryptedCallModal } from './components/common/EncryptedCallModal';
import { ShieldCheck, ArrowUpRight } from 'lucide-react';

export const MainContent: React.FC = () => {
  const {
    currentTab,
    setCurrentTab,
    isAuthenticated,
    authUser,
    activeCall,
    acceptEncryptedCall,
    endEncryptedCall
  } = useApp();

  const [isAppMode, setIsAppMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const params = new URLSearchParams(window.location.search);
    const isStandalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;
    return (
      isStandalone ||
      params.get('app') === '1' ||
      sessionStorage.getItem('swiftmoto_app_mode') === '1'
    );
  });

  // Scroll to top on view change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentTab]);

  const renderCurrentView = () => {
    switch (currentTab) {
      case 'home':
        return <HomePage />;
      case 'services':
        return <ServicesPage />;
      case 'pricing':
        return <PricingPage />;
      case 'coverage':
        return <CoveragePage />;
      case 'tracking':
        return <LiveTrackingPage />;
      case 'order-wizard':
        return <OrderWizardPage />;
      case 'business':
        return <BusinessSolutionsPage />;
      case 'driver-careers':
        return <DriverCareersPage />;
      case 'about':
        return <AboutUsPage />;
      case 'help':
        return <HelpCenterPage />;
      case 'signin':
        return <SignInPage />;
      case 'portal-customer':
        if (!isAuthenticated) {
          return (
            <div className="max-w-lg mx-auto px-6 py-20">
              <div className="card-kelp border border-[#00827c] text-center space-y-4">
                <ShieldCheck className="w-10 h-10 text-[#cbfffc] mx-auto" />
                <h2 className="font-matter font-medium text-2xl text-[#ffffff]">Passenger Authentication Required</h2>
                <p className="text-xs font-matter text-[#bbc7c6]">
                  Please sign in or complete automated Passenger Setup to access your wallet, referral promo link, and rides.
                </p>
                <button type="button" onClick={() => setCurrentTab('signin')} className="btn-aurora mx-auto">
                  <span>Sign In / Setup</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        }
        return <CustomerPortal />;
      case 'portal-driver':
        if (!isAuthenticated || !authUser?.mfaVerified) {
          return (
            <div className="max-w-lg mx-auto px-6 py-20">
              <div className="card-kelp border border-[#00827c] text-center space-y-4">
                <ShieldCheck className="w-10 h-10 text-[#cbfffc] mx-auto" />
                <h2 className="font-matter font-medium text-2xl text-[#ffffff]">Driver Authentication &amp; MFA Required</h2>
                <p className="text-xs font-matter text-[#bbc7c6]">
                  Sign in with your Driver account and verify your 6-digit OTP to access the Driver Cockpit.
                </p>
                <button type="button" onClick={() => setCurrentTab('signin')} className="btn-aurora mx-auto">
                  <span>Driver Sign In / Setup</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        }
        return <DriverPortal />;
      case 'portal-business':
        return <BusinessPortal />;
      case 'portal-management':
        if (!isAuthenticated || !authUser?.mfaVerified) {
          return (
            <div className="max-w-lg mx-auto px-6 py-20">
              <div className="card-kelp border border-[#00827c] text-center space-y-4">
                <ShieldCheck className="w-10 h-10 text-[#cbfffc] mx-auto" />
                <h2 className="font-matter font-medium text-2xl text-[#ffffff]">Dispatch Admin MFA Required</h2>
                <p className="text-xs font-matter text-[#bbc7c6]">
                  Management routes are protected. Sign in and complete MFA verification to continue.
                </p>
                <button type="button" onClick={() => setCurrentTab('signin')} className="btn-aurora mx-auto">
                  <span>Admin Sign In</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        }
        return <ManagementPortal />;
      default:
        return <HomePage />;
    }
  };

  if (!isAppMode) {
    return (
      <WebsiteDownloadGate
        onEnterApp={() => {
          sessionStorage.setItem('swiftmoto_app_mode', '1');
          setIsAppMode(true);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col justify-between relative bg-white text-black pb-28">
      
      {/* SwiftMoto Slide-In Notification Center */}
      <SwiftMotoNotificationCenter />

      {/* Encrypted Online Call Modal */}
      <EncryptedCallModal
        session={activeCall}
        onAccept={acceptEncryptedCall}
        onEnd={endEncryptedCall}
      />

      <div>
        <Navbar />
        <main key={currentTab} className="w-full swift-page-enter">
          {renderCurrentView()}
        </main>
      </div>

      <FloatingBottomNav />
    </div>
  );
};

export function App() {
  return <MainContent />;
}

export default App;
