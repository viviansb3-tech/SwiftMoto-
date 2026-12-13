import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ArrowUpRight } from 'lucide-react';
import { BLOEM_SUBURBS } from '../../data/bloemfonteinData';

export const BusinessPortal: React.FC = () => {
  const { businessPartners, currentBusinessId, setCurrentBusinessId, orders, createOrder, showToast, setSelectedTrackingId, setCurrentTab } = useApp();

  const currentBusiness = businessPartners.find(b => b.id === currentBusinessId) || businessPartners[0];
  const [showDispatchModal, setShowDispatchModal] = useState(false);

  // Quick Dispatch Form State
  const [branch, setBranch] = useState(currentBusiness.branches[0]?.name || 'Main Branch');
  const [recipientName, setRecipientName] = useState('Thabo Molefe');
  const [recipientPhone, setRecipientPhone] = useState('+27 76 902 4431');
  const [deliverySuburb, setDeliverySuburb] = useState('Universitas');
  const [deliveryAddress, setDeliveryAddress] = useState('78 University Way');
  const [itemDesc, setItemDesc] = useState('2 x Meal Packs');
  const [orderValue, setOrderValue] = useState(280);

  const handleQuickDispatch = (e: React.FormEvent) => {
    e.preventDefault();

    const newOrder = createOrder({
      customerName: currentBusiness.companyName,
      customerPhone: currentBusiness.phone,
      customerEmail: currentBusiness.email,
      pickupAddress: currentBusiness.branches[0]?.address || 'Merchant HQ',
      pickupSuburb: 'Dan Pienaar',
      pickupContact: currentBusiness.contactPerson,
      deliveryAddress,
      deliverySuburb,
      recipientName,
      recipientPhone,
      packageCategory: currentBusiness.sector === 'restaurant' ? 'Hot Food & Meals' : currentBusiness.sector === 'pharmacy' ? 'Medical Prescription' : 'Retail Goods',
      packageSize: 'medium',
      packageDescription: itemDesc,
      declaredValueZar: orderValue,
      serviceType: currentBusiness.sector === 'restaurant' ? 'food' : 'business',
      isScheduled: false,
      paymentMethod: 'business_account'
    });

    setShowDispatchModal(false);
    showToast(`Merchant dispatch SM-${newOrder.id} confirmed. Billed R${newOrder.totalZar}.`, 'success');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-10 space-y-8">
      
      {/* Merchant Header */}
      <div className="card-kelp flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-[6px] bg-[#012624] border border-[#cbfffc] text-[#ffffff] flex items-center justify-center font-matter font-medium text-xl">
            🏢
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-matter font-medium text-2xl text-[#ffffff]">{currentBusiness.companyName}</h1>
              <span className="bg-[#012624] text-[#cbfffc] border border-[#00827c] text-[10px] font-matter uppercase tracking-[0.12em] px-2 py-0.5 rounded-[4px]">
                {currentBusiness.tier.replace(/_/g, ' ')}
              </span>
            </div>
            <p className="text-xs font-matter text-[#bbc7c6] mt-0.5 font-mono">
              Contact: {currentBusiness.contactPerson} • {currentBusiness.phone} • {currentBusiness.email}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={currentBusinessId}
            onChange={(e) => setCurrentBusinessId(e.target.value)}
            className="px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs font-matter text-[#ffffff] focus:outline-none focus:border-[#cbfffc]"
          >
            {businessPartners.map(bp => (
              <option key={bp.id} value={bp.id} className="bg-[#012624]">{bp.companyName}</option>
            ))}
          </select>

          <button
            onClick={() => setShowDispatchModal(true)}
            className="btn-aurora"
          >
            <span>Create Quick Dispatch</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card-deep p-5">
          <div className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#edfffe]">Deliveries Month</div>
          <div className="text-3xl font-matter font-medium text-[#ffffff] tracking-[-0.04em] mt-1">{currentBusiness.monthlyDeliveries + 12}</div>
        </div>
        <div className="card-deep p-5">
          <div className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#edfffe]">Avg Transit Speed</div>
          <div className="text-3xl font-matter font-medium text-[#cbfffc] tracking-[-0.04em] mt-1">26.4m</div>
        </div>
        <div className="card-deep p-5">
          <div className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#edfffe]">On-Time SLA</div>
          <div className="text-3xl font-matter font-medium text-[#ffffff] tracking-[-0.04em] mt-1">99.2%</div>
        </div>
        <div className="card-deep p-5">
          <div className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#edfffe]">30-Day Billed Total</div>
          <div className="text-3xl font-matter font-medium text-[#fde9ff] tracking-[-0.04em] mt-1">R{currentBusiness.accountBalanceZar}</div>
        </div>
      </div>

      {/* Tables & Management */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Orders */}
        <div className="lg:col-span-8 card-deep space-y-4">
          <div className="flex items-center justify-between border-b border-[#707777]/30 pb-3">
            <div className="eyebrow-label text-[#edfffe]">MERCHANT DISPATCH LOG</div>
            <span className="text-[10px] font-mono text-[#cbfffc]">Auto-billed statement</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-matter">
              <thead className="border-b border-[#707777]/30 text-[#bbc7c6] uppercase tracking-[0.08em] text-[10px]">
                <tr>
                  <th className="p-3">Order / Recipient</th>
                  <th className="p-3">Destination</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Fee</th>
                  <th className="p-3 text-right">Radar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#707777]/20 text-[#bbc7c6]">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-[#003734]/30">
                    <td className="p-3">
                      <div className="font-mono font-medium text-[#ffffff]">{o.trackingNumber}</div>
                      <div className="text-[10px] text-[#bbc7c6]">{o.recipientName}</div>
                    </td>
                    <td className="p-3">
                      <div className="text-[#ffffff] font-medium">{o.deliverySuburb}</div>
                      <div className="text-[10px] text-[#bbc7c6]">{o.deliveryAddress}</div>
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-[4px] text-[10px] font-matter uppercase tracking-[0.08em] ${
                        o.status === 'delivered' ? 'bg-[#012624] text-[#cbfffc] border border-[#00827c]' : 'bg-[#012624] text-[#fde9ff] border border-[#707777]'
                      }`}>
                        {o.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="p-3 font-medium text-[#fde9ff]">R{o.totalZar}</td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => {
                          setSelectedTrackingId(o.trackingNumber);
                          setCurrentTab('tracking');
                        }}
                        className="text-[#cbfffc] hover:underline"
                      >
                        Radar →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Branches & Statements */}
        <div className="lg:col-span-4 space-y-6">
          <div className="card-deep space-y-3">
            <div className="eyebrow-label text-[#edfffe]">REGISTERED BRANCHES</div>
            <div className="space-y-2 text-xs font-matter">
              {currentBusiness.branches.map((b, idx) => (
                <div key={idx} className="p-3 bg-[#012624] rounded-[6px] border border-[#707777]/20">
                  <div className="font-medium text-[#ffffff]">{b.name}</div>
                  <div className="text-[#bbc7c6] text-[11px] mt-0.5">{b.address}</div>
                  <div className="text-[10px] text-[#bbc7c6] font-mono mt-0.5">Tel: {b.contact}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="card-deep space-y-3">
            <div className="eyebrow-label text-[#edfffe]">TAX STATEMENTS</div>
            <div className="space-y-2 text-xs font-matter">
              <div className="p-3 bg-[#012624] rounded-[6px] border border-[#707777]/20 flex justify-between items-center">
                <div>
                  <div className="font-medium text-[#ffffff]">Statement - July 2026</div>
                  <div className="text-[10px] text-[#cbfffc] font-mono">INV-B2B-4401 • Paid</div>
                </div>
                <button
                  onClick={() => showToast('Downloading Statement PDF...', 'info')}
                  className="text-xs text-[#cbfffc] hover:underline"
                >
                  PDF
                </button>
              </div>

              <div className="p-3 bg-[#012624] rounded-[6px] border border-[#707777]/20 flex justify-between items-center">
                <div>
                  <div className="font-medium text-[#ffffff]">Statement - June 2026</div>
                  <div className="text-[10px] text-[#cbfffc] font-mono">INV-B2B-4290 • Paid</div>
                </div>
                <button
                  onClick={() => showToast('Downloading Statement PDF...', 'info')}
                  className="text-xs text-[#cbfffc] hover:underline"
                >
                  PDF
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* DISPATCH MODAL */}
      {showDispatchModal && (
        <div className="fixed inset-0 bg-[#011d1c]/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="card-kelp max-w-lg w-full p-8 space-y-4">
            <div className="flex items-center justify-between border-b border-[#707777]/30 pb-3">
              <h3 className="font-matter font-medium text-lg text-[#ffffff]">
                Merchant Quick Dispatch
              </h3>
              <button onClick={() => setShowDispatchModal(false)} className="text-[#bbc7c6] hover:text-[#ffffff]">✕</button>
            </div>

            <form onSubmit={handleQuickDispatch} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Branch</label>
                  <select
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="w-full px-3 py-2 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                  >
                    {currentBusiness.branches.map(b => (
                      <option key={b.name} value={b.name} className="bg-[#012624]">{b.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Destination Suburb</label>
                  <select
                    value={deliverySuburb}
                    onChange={(e) => setDeliverySuburb(e.target.value)}
                    className="w-full px-3 py-2 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                  >
                    {BLOEM_SUBURBS.map(s => (
                      <option key={s.id} value={s.name} className="bg-[#012624]">{s.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Customer Delivery Street Address</label>
                <input
                  type="text"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="e.g. 14 General Hertzog St"
                  className="w-full px-3 py-2 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Recipient Name</label>
                  <input
                    type="text"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    className="w-full px-3 py-2 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Recipient Phone</label>
                  <input
                    type="text"
                    value={recipientPhone}
                    onChange={(e) => setRecipientPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Item Description</label>
                  <input
                    type="text"
                    value={itemDesc}
                    onChange={(e) => setItemDesc(e.target.value)}
                    className="w-full px-3 py-2 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Approx. Value (ZAR)</label>
                  <input
                    type="number"
                    value={orderValue}
                    onChange={(e) => setOrderValue(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                    required
                  />
                </div>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowDispatchModal(false)}
                  className="flex-1 btn-kelp"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 btn-aurora"
                >
                  Dispatch Nearest Rider
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
