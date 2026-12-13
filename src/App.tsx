import React, { useEffect } from 'react';
import { useApp } from './context/AppContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';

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

import { X } from 'lucide-react';

export const MainContent: React.FC = () => {
  const { currentTab, toasts, removeToast } = useApp();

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
        return <CustomerPortal />;
      case 'portal-driver':
        return <DriverPortal />;
      case 'portal-business':
        return <BusinessPortal />;
      case 'portal-management':
        return <ManagementPortal />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between relative bg-[#012624] text-[#ffffff]">
      
      {/* Toast Notification Container */}
      <div className="fixed top-24 right-4 sm:right-10 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto p-4 rounded-[6px] border bg-[#003734] flex items-start justify-between gap-3 text-xs font-matter ${
              t.type === 'success' ? 'text-[#cbfffc] border-[#00827c]' :
              t.type === 'warning' ? 'text-[#fde9ff] border-[#707777]' :
              t.type === 'error' ? 'text-[#fde9ff] border-rose-800' :
              'text-[#ffffff] border-[#707777]/40'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#cbfffc] flex-shrink-0"></span>
              <span className="leading-snug">{t.message}</span>
            </div>
            <button
              onClick={() => removeToast(t.id)}
              className="text-[#bbc7c6] hover:text-[#ffffff] transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      <div>
        <Navbar />
        <main className="w-full">
          {renderCurrentView()}
        </main>
      </div>

      <Footer />
    </div>
  );
};

export function App() {
  return <MainContent />;
}

export default App;
