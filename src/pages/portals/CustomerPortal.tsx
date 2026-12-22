import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ArrowUpRight, Copy, Tag, Wallet } from 'lucide-react';
import { StarRatingBadge } from '../../components/common/StarRatingBadge';
import { LocationConsentBar } from '../../components/common/LocationConsentBar';
import { SafetyReviewStream } from '../../components/common/SafetyReviewStream';

export const CustomerPortal: React.FC = () => {
  const {
    orders,
    passengerProfile,
    applyReferralCode,
    setSelectedTrackingId,
    setCurrentTab,
    showToast
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'orders' | 'addresses' | 'rewards' | 'receipts'>('orders');
  const [promoInput, setPromoInput] = useState('');

  const referralUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?ref=${passengerProfile.referralCode}`
      : `https://swiftmoto.co.za/?ref=${passengerProfile.referralCode}`;

  const savedAddresses = [
    { id: '1', label: 'Primary Residence', address: '24 Paul Roux Ave, Dan Pienaar', isDefault: true },
    { id: '2', label: 'Medical Clinic', address: 'Bloemgate Medical Centre, Brandwag', isDefault: false },
    { id: '3', label: 'Campus Res', address: '78 University Way, Universitas', isDefault: false },
  ];

  const activeOrders = orders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled');
  const pastOrders = orders.filter(o => o.status === 'delivered');

  const handleTrack = (trackingNumber: string) => {
    setSelectedTrackingId(trackingNumber);
    setCurrentTab('tracking');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-10 space-y-8">
      <LocationConsentBar />
      
      {/* Profile Header */}
      <div className="card-kelp flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          {passengerProfile.avatar ? (
            <img
              src={passengerProfile.avatar}
              alt={passengerProfile.name}
              className="w-14 h-14 rounded-[8px] object-cover border border-[#cbfffc]"
            />
          ) : (
            <div className="w-14 h-14 rounded-[6px] bg-[#012624] border border-[#cbfffc] text-[#ffffff] flex items-center justify-center font-matter font-medium text-xl">
              {passengerProfile.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
            </div>
          )}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-matter font-medium text-2xl text-[#ffffff]">{passengerProfile.name}</h1>
              <span className="bg-[#012624] text-[#cbfffc] border border-[#00827c] text-[10px] font-matter uppercase tracking-[0.12em] px-2 py-0.5 rounded-[4px]">
                {passengerProfile.gender.toUpperCase()} PASSENGER
              </span>
              <StarRatingBadge rating={passengerProfile.rating} />
            </div>
            <p className="text-xs font-matter text-[#bbc7c6] mt-0.5 font-mono">
              {passengerProfile.email} • {passengerProfile.phone} • Promo: {passengerProfile.referralCode}
            </p>
          </div>
        </div>

        <button
          onClick={() => setCurrentTab('order-wizard')}
          className="btn-aurora"
        >
          <span>Book a Taxi</span>
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      {/* Permanent Profile Referral Promotion Card */}
      <div className="card-deep border border-[#00827c]/60 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-matter uppercase tracking-[0.12em] text-[#cbfffc]">
            <Tag className="w-3.5 h-3.5" />
            <span>Your Permanent Referral Promotion Link</span>
          </div>
          <p className="text-xs font-matter text-[#bbc7c6]">
            Share your link or code <strong className="text-[#ffffff] font-mono">{passengerProfile.referralCode}</strong> — friends get +150 pts when they sign up and you earn SwiftRewards!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(referralUrl);
              showToast(`Referral link copied (${passengerProfile.referralCode})!`, 'success', {
                title: 'SwiftMoto Promo',
              });
            }}
            className="btn-aurora !py-2 !px-3.5 text-xs"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Copy Referral Link</span>
          </button>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (applyReferralCode(promoInput)) setPromoInput('');
            }}
            className="flex gap-1.5"
          >
            <input
              type="text"
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value)}
              placeholder="Apply promo code..."
              className="w-36 px-3 py-2 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs font-mono text-[#ffffff]"
            />
            <button type="submit" className="btn-kelp !py-2 !px-3 text-xs border border-[#00827c]">
              Apply
            </button>
          </form>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card-deep p-5">
          <div className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#edfffe]">Active In Transit</div>
          <div className="text-3xl font-matter font-medium text-[#fde9ff] tracking-[-0.04em] mt-1">{activeOrders.length}</div>
        </div>
        <div className="card-deep p-5">
          <div className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#edfffe]">Completed Trips</div>
          <div className="text-3xl font-matter font-medium text-[#ffffff] tracking-[-0.04em] mt-1">{pastOrders.length}</div>
        </div>
        <div className="card-deep p-5">
          <div className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#edfffe]">Rewards Points</div>
          <div className="text-3xl font-matter font-medium text-[#cbfffc] tracking-[-0.04em] mt-1">{passengerProfile.rewardPoints} pts</div>
        </div>
        <div className="card-deep p-5">
          <div className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#edfffe] flex items-center gap-1">
            <Wallet className="w-3 h-3" /> In-App Wallet
          </div>
          <div className="text-3xl font-matter font-medium text-[#ffffff] tracking-[-0.04em] mt-1">R{passengerProfile.walletBalanceZar}</div>
        </div>
      </div>

      {/* Passenger Safety Reviews Stream */}
      <SafetyReviewStream
        title="Your Passenger Safety Review Stream (Visible to Drivers)"
        reviews={passengerProfile.reviews}
      />

      {/* Sub Tabs */}
      <div className="flex gap-2 border-b border-[#707777]/30 pb-2">
        {[
          { id: 'orders', label: 'MY DISPATCHES', count: orders.length },
          { id: 'addresses', label: 'SAVED ADDRESSES', count: savedAddresses.length },
          { id: 'rewards', label: 'LOYALTY REWARDS' },
          { id: 'receipts', label: 'TAX INVOICES' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id as any)}
            className={`px-3.5 py-2 rounded-[6px] text-xs font-matter uppercase tracking-[0.12em] transition-colors ${
              activeSubTab === tab.id
                ? 'bg-[#003734] text-[#cbfffc] font-medium border border-[#00827c]'
                : 'text-[#bbc7c6] hover:bg-[#003734]/40'
            }`}
          >
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* SUB-TAB 1: ORDERS */}
      {activeSubTab === 'orders' && (
        <div className="space-y-6">
          {activeOrders.length > 0 && (
            <div className="space-y-3">
              <div className="eyebrow-label text-[#edfffe]">
                ACTIVE TRIPS ({activeOrders.length})
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeOrders.map((order) => (
                  <div
                    key={order.id}
                    className="card-kelp border border-[#00827c] space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-[#cbfffc]">
                        {order.trackingNumber}
                      </span>
                      <span className="text-[10px] font-matter uppercase tracking-[0.12em] px-2 py-0.5 rounded-[4px] bg-[#012624] text-[#ffffff] border border-[#707777]/40">
                        {order.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="space-y-2 text-xs font-matter">
                      <div>
                        <span className="text-[#bbc7c6]">From:</span>
                        <div className="text-[#ffffff] font-medium">{order.pickupSuburb} ({order.pickupAddress})</div>
                      </div>
                      <div>
                        <span className="text-[#bbc7c6]">To:</span>
                        <div className="text-[#ffffff] font-medium">{order.deliverySuburb} ({order.deliveryAddress})</div>
                      </div>
                      <div className="text-[#cbfffc]">
                        Target ETA: ~{order.etaMinutes} mins • Rider: {order.assignedDriverName || 'Auto Dispatching'}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#707777]/30 flex items-center justify-between">
                      <span className="font-matter font-medium text-sm text-[#ffffff]">R{order.totalZar} (Paid)</span>
                      <button
                        onClick={() => handleTrack(order.trackingNumber)}
                        className="btn-aurora py-2 px-3 text-xs"
                      >
                        <span>Live Radar</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* History */}
          <div className="card-deep space-y-4">
            <div className="eyebrow-label text-[#edfffe]">COMPLETED DISPATCH LOG</div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-matter">
                <thead className="border-b border-[#707777]/30 text-[#bbc7c6] uppercase tracking-[0.08em] text-[10px]">
                  <tr>
                    <th className="p-3">Tracking ID</th>
                    <th className="p-3">Route</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Total</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#707777]/20 text-[#bbc7c6]">
                  {pastOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-[#003734]/30">
                      <td className="p-3 font-mono font-medium text-[#ffffff]">{order.trackingNumber}</td>
                      <td className="p-3">{order.pickupSuburb} → {order.deliverySuburb}</td>
                      <td className="p-3">{order.packageCategory}</td>
                      <td className="p-3 font-medium text-[#fde9ff]">R{order.totalZar}</td>
                      <td className="p-3 text-[#cbfffc]">Delivered</td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => handleTrack(order.trackingNumber)}
                          className="text-[#cbfffc] hover:underline"
                        >
                          View POD
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: ADDRESSES */}
      {activeSubTab === 'addresses' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {savedAddresses.map((addr) => (
            <div key={addr.id} className="card-deep space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-matter font-medium text-sm text-[#ffffff]">{addr.label}</span>
                {addr.isDefault && (
                  <span className="text-[9px] font-matter uppercase tracking-[0.12em] bg-[#012624] text-[#cbfffc] border border-[#00827c] px-1.5 py-0.5 rounded-[4px]">
                    Default
                  </span>
                )}
              </div>
              <p className="text-xs font-matter text-[#bbc7c6]">{addr.address}</p>
              <div className="pt-2">
                <button
                  onClick={() => {
                    sessionStorage.setItem('swiftmoto_draft_quote', JSON.stringify({ delivery: 'Dan Pienaar' }));
                    setCurrentTab('order-wizard');
                  }}
                  className="text-xs font-matter text-[#cbfffc] hover:underline"
                >
                  Deliver Here →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SUB-TAB 3: REWARDS */}
      {activeSubTab === 'rewards' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="card-kelp space-y-4">
            <div className="eyebrow-label text-[#edfffe]">REWARDS VAULT</div>
            <div className="text-5xl font-matter font-medium text-[#fde9ff] tracking-[-0.04em]">480 Points</div>
            <p className="text-xs font-matter text-[#bbc7c6]">
              Earn 10 points for every R10 spent. Redeem 500 points for a <strong className="text-[#ffffff]">FREE R50 Delivery Voucher</strong> anywhere in Bloemfontein.
            </p>
            <button
              onClick={() => showToast('20 more points needed to redeem voucher', 'info')}
              className="btn-aurora"
            >
              Redeem Voucher
            </button>
          </div>

          <div className="card-deep space-y-4">
            <div className="eyebrow-label text-[#edfffe]">REFERRAL CODE</div>
            <p className="text-xs font-matter text-[#bbc7c6]">
              Give a colleague R20 off their first booking, and receive 100 SwiftRewards points upon completion.
            </p>
            <div className="p-3 bg-[#012624] border border-[#707777]/30 rounded-[6px] flex items-center justify-between">
              <span className="font-mono text-sm text-[#cbfffc]">SWIFT-LERATO-20</span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText('SWIFT-LERATO-20');
                  showToast('Referral code copied', 'success');
                }}
                className="btn-kelp py-1 px-3 text-xs"
              >
                Copy
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: RECEIPTS */}
      {activeSubTab === 'receipts' && (
        <div className="card-deep space-y-3">
          <div className="eyebrow-label text-[#edfffe]">TAX INVOICE REPOSITORY</div>
          <div className="space-y-2 text-xs font-matter">
            {orders.map((o) => (
              <div key={o.id} className="p-3 bg-[#012624] border border-[#707777]/20 rounded-[6px] flex items-center justify-between">
                <div>
                  <div className="font-medium text-[#ffffff]">INV-{o.id} ({o.createdAt.split('T')[0]})</div>
                  <div className="text-[10px] text-[#bbc7c6] font-mono">{o.pickupSuburb} → {o.deliverySuburb} • R{o.totalZar}</div>
                </div>
                <button
                  onClick={() => showToast(`Downloaded Tax Invoice for ${o.trackingNumber}`, 'success')}
                  className="text-xs text-[#cbfffc] hover:underline"
                >
                  Download PDF
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
