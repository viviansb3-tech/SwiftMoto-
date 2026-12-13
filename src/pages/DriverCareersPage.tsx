import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';

export const DriverCareersPage: React.FC = () => {
  const { submitDriverApplication, setCurrentTab, setCurrentRole } = useApp();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [idNumber, setIdNumber] = useState('');
  const [bikeDetails, setBikeDetails] = useState('Honda Ace 125 (Own Motorcycle)');
  const [licenseCode, setLicenseCode] = useState('Code A (Full Motorcycle)');
  const [hasHelmet, setHasHelmet] = useState(true);
  const [hasSmartphone, setHasSmartphone] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !idNumber) return;

    submitDriverApplication({
      name,
      phone,
      idNumber,
      bikeDetails,
      licenseCode
    });
    setSubmitted(true);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-16 space-y-16">
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="eyebrow-label text-[#edfffe]">RIDER LOGISTICS DESK</div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-matter font-medium text-[#ffffff] tracking-[-0.04em] leading-[1.05]">
            Ride with SwiftMoto Express
          </h1>
          <p className="text-base font-matter text-[#bbc7c6] leading-[1.4]">
            Join the most dependable motorcycle delivery network in the Free State. Keep 75–80% of trip fares with weekly direct bank transfers.
          </p>

          <div className="grid grid-cols-3 gap-4 pt-2">
            <div className="card-deep p-4 space-y-1">
              <div className="text-2xl font-matter font-medium text-[#fde9ff]">R3,500+</div>
              <div className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#edfffe]">Avg Weekly Payout</div>
            </div>
            <div className="card-deep p-4 space-y-1">
              <div className="text-2xl font-matter font-medium text-[#cbfffc]">Weekly</div>
              <div className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#edfffe]">Direct Deposits</div>
            </div>
            <div className="card-deep p-4 space-y-1">
              <div className="text-2xl font-matter font-medium text-[#ffffff]">100%</div>
              <div className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#edfffe]">Tips Retained</div>
            </div>
          </div>
        </div>

        {/* Application Form */}
        <div className="lg:col-span-5">
          <div className="card-kelp p-8">
            {!submitted ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="border-b border-[#707777]/30 pb-3">
                  <h3 className="font-matter font-medium text-xl text-[#ffffff]">Rider Application</h3>
                  <p className="text-xs font-matter text-[#bbc7c6]">Apply in 2 minutes</p>
                </div>

                <div>
                  <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Full Legal Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. David Mthembu"
                    className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Cell Phone (WhatsApp)</label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 073 900 1234"
                      className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-matter text-[#bbc7c6] mb-1">SA ID / Passport</label>
                    <input
                      type="text"
                      value={idNumber}
                      onChange={(e) => setIdNumber(e.target.value)}
                      placeholder="e.g. 9204125890081"
                      className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Licence</label>
                    <select
                      value={licenseCode}
                      onChange={(e) => setLicenseCode(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                    >
                      <option value="Code A" className="bg-[#012624]">Code A (Full)</option>
                      <option value="Code A1" className="bg-[#012624]">Code A1 (125cc)</option>
                      <option value="Learners" className="bg-[#012624]">Learners Licence</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Motorcycle</label>
                    <select
                      value={bikeDetails}
                      onChange={(e) => setBikeDetails(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                    >
                      <option value="Own Motorcycle" className="bg-[#012624]">Own Motorcycle (125cc+)</option>
                      <option value="Need Fleet Bike" className="bg-[#012624]">Need Fleet Rental Bike</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2 pt-1 text-xs font-matter text-[#bbc7c6]">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasHelmet}
                      onChange={(e) => setHasHelmet(e.target.checked)}
                      className="rounded-[4px] bg-[#012624] border-[#707777]"
                    />
                    <span>I own a certified helmet & protective riding gear</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasSmartphone}
                      onChange={(e) => setHasSmartphone(e.target.checked)}
                      className="rounded-[4px] bg-[#012624] border-[#707777]"
                    />
                    <span>I have a smartphone with active GPS data</span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full btn-aurora py-3.5"
                >
                  <span>Submit Rider Application</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <div className="text-center py-8 space-y-4">
                <div className="w-12 h-12 rounded-[6px] bg-[#012624] border border-[#cbfffc] text-[#cbfffc] mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="font-matter font-medium text-xl text-[#ffffff]">Application Logged</h3>
                <p className="text-xs font-matter text-[#bbc7c6]">
                  Thanks <strong className="text-[#ffffff]">{name}</strong>. Operations will review your licence and dispatch an onboarding SMS.
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => {
                      setCurrentRole('driver');
                      setCurrentTab('portal-driver');
                    }}
                    className="btn-aurora w-full"
                  >
                    <span>Launch Driver Cockpit HUD</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

    </div>
  );
};
