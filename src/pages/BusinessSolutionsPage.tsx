import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';

export const BusinessSolutionsPage: React.FC = () => {
  const { addBusinessLead, setCurrentTab, setCurrentRole } = useApp();

  const [companyName, setCompanyName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [sector, setSector] = useState<'restaurant' | 'pharmacy' | 'retail' | 'corporate'>('restaurant');
  const [estimatedMonthly, setEstimatedMonthly] = useState('50 - 150 deliveries / month');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName || !contactPerson || !email || !phone) return;

    addBusinessLead({
      companyName,
      contactPerson,
      email,
      phone,
      sector,
      tier: 'swift_growth'
    });
    setSubmitted(true);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-16 space-y-16">
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="eyebrow-label text-[#edfffe]">B2B LOGISTICS PROTOCOL</div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-matter font-medium text-[#ffffff] tracking-[-0.04em] leading-[1.05]">
            Outsource Fleet Capacity to SwiftMoto
          </h1>
          <p className="text-base font-matter text-[#bbc7c6] leading-[1.4]">
            Eliminate bike maintenance costs, driver absence hurdles, and fuel spikes. SwiftMoto provides Bloemfontein restaurants, pharmacies, and retailers with dedicated on-demand courier throughput.
          </p>

          <div className="grid grid-cols-3 gap-4 pt-2">
            <div className="card-deep p-4 space-y-1">
              <div className="text-2xl font-matter font-medium text-[#fde9ff]">30 Days</div>
              <div className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#edfffe]">Tax Statement</div>
            </div>
            <div className="card-deep p-4 space-y-1">
              <div className="text-2xl font-matter font-medium text-[#cbfffc]">15–25%</div>
              <div className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#edfffe]">Volume Rebate</div>
            </div>
            <div className="card-deep p-4 space-y-1">
              <div className="text-2xl font-matter font-medium text-[#ffffff]">99.4%</div>
              <div className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#edfffe]">On-Time SLA</div>
            </div>
          </div>
        </div>

        {/* Lead Capture Form */}
        <div className="lg:col-span-5">
          <div className="card-kelp p-8">
            {!submitted ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="border-b border-[#707777]/30 pb-3">
                  <h3 className="font-matter font-medium text-xl text-[#ffffff]">Merchant Partner Registration</h3>
                  <p className="text-xs font-matter text-[#bbc7c6]">Commercial dispatch access and volume pricing</p>
                </div>

                <div>
                  <label className="block text-xs font-matter font-medium uppercase tracking-[0.08em] text-[#bbc7c6] mb-1">Company / Store Name</label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Free State Bistro"
                    className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff] focus:outline-none focus:border-[#cbfffc]"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Contact Person</label>
                    <input
                      type="text"
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                      placeholder="e.g. Johan Venter"
                      className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Business Phone</label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 051 448 9000"
                      className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. orders@company.co.za"
                    className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Sector</label>
                    <select
                      value={sector}
                      onChange={(e) => setSector(e.target.value as any)}
                      className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                    >
                      <option value="restaurant" className="bg-[#012624]">Restaurant / Food</option>
                      <option value="pharmacy" className="bg-[#012624]">Pharmacy / Medical</option>
                      <option value="retail" className="bg-[#012624]">Retail / Goods</option>
                      <option value="corporate" className="bg-[#012624]">Corporate / Legal</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Est. Volume</label>
                    <select
                      value={estimatedMonthly}
                      onChange={(e) => setEstimatedMonthly(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                    >
                      <option value="20 - 50 / mo" className="bg-[#012624]">20 - 50 / month</option>
                      <option value="50 - 150 / mo" className="bg-[#012624]">50 - 150 / month</option>
                      <option value="150 - 500+ / mo" className="bg-[#012624]">150 - 500+ / month</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full btn-aurora py-3.5"
                >
                  <span>Submit Partnership Protocol</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <div className="text-center py-8 space-y-4">
                <div className="w-12 h-12 rounded-[6px] bg-[#012624] border border-[#cbfffc] text-[#cbfffc] mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="font-matter font-medium text-xl text-[#ffffff]">Partnership Protocol Received</h3>
                <p className="text-xs font-matter text-[#bbc7c6]">
                  Profile initialized for <strong className="text-[#ffffff]">{companyName}</strong>. Our commercial team will contact you.
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => {
                      setCurrentRole('business');
                      setCurrentTab('portal-business');
                    }}
                    className="btn-aurora w-full"
                  >
                    <span>Launch Merchant Portal</span>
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
