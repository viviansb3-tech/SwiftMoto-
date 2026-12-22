import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { BloemfonteinMap } from '../../components/common/BloemfonteinMap';
import { Phone, ArrowUpRight } from 'lucide-react';

export const ManagementPortal: React.FC = () => {
  const { 
    orders, 
    drivers, 
    tickets, 
    sendTicketReply, 
    assignDriverToOrder, 
    updateOrderStatus,
    driverApplications,
    flagDriverActivity,
    reinstateDriver,
    flagAsScammerPermanent,
    bannedIdentities,
    advisoryInsights,
    showToast 
  } = useApp();

  const [activeTab, setActiveTab] = useState<'dispatch' | 'fleet' | 'support' | 'recruitment' | 'analytics'>('dispatch');
  const [selectedTicketId, setSelectedTicketId] = useState<string>(tickets[0]?.id || '');
  const [replyMessage, setReplyMessage] = useState('');

  const activeOrders = orders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled');
  const onDutyDrivers = drivers.filter(d => d.onDuty);
  const totalRevenue = orders.reduce((sum, o) => sum + o.totalZar, 0);

  const selectedTicket = tickets.find(t => t.id === selectedTicketId) || tickets[0];

  const handleReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyMessage.trim() || !selectedTicket) return;
    sendTicketReply(selectedTicket.id, replyMessage.trim(), true);
    setReplyMessage('');
    showToast('Dispatch response sent to ticket', 'success');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-10 space-y-8">
      
      {/* Header */}
      <div className="card-kelp flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-[6px] bg-[#012624] border border-[#cbfffc] text-[#ffffff] flex items-center justify-center font-matter font-medium text-xl">
            📡
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-matter font-medium text-2xl text-[#ffffff]">Bloemfontein Central Dispatch Console</h1>
              <span className="bg-[#012624] text-[#cbfffc] border border-[#00827c] text-[10px] font-matter uppercase tracking-[0.12em] px-2 py-0.5 rounded-[4px]">
                ADMIN
              </span>
            </div>
            <p className="text-xs font-matter text-[#bbc7c6] mt-0.5 font-mono">
              Live Fleet Telemetry • Route Optimization • Operations Monitoring
            </p>
          </div>
        </div>

        <span className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#cbfffc] bg-[#012624] px-3 py-1.5 rounded-[6px] border border-[#00827c]">
          ● RADAR ONLINE
        </span>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card-deep p-5">
          <div className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#edfffe]">Active Trips</div>
          <div className="text-3xl font-matter font-medium text-[#fde9ff] tracking-[-0.04em] mt-1">{activeOrders.length}</div>
        </div>

        <div className="card-deep p-5">
          <div className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#edfffe]">Fleet on Duty</div>
          <div className="text-3xl font-matter font-medium text-[#ffffff] tracking-[-0.04em] mt-1">
            {onDutyDrivers.length} <span className="text-xs text-[#bbc7c6]">/ {drivers.length}</span>
          </div>
        </div>

        <div className="card-deep p-5">
          <div className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#edfffe]">Gross Bookings</div>
          <div className="text-3xl font-matter font-medium text-[#cbfffc] tracking-[-0.04em] mt-1">R{totalRevenue}</div>
        </div>

        <div className="card-deep p-5">
          <div className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#edfffe]">Open Tickets</div>
          <div className="text-3xl font-matter font-medium text-[#fde9ff] tracking-[-0.04em] mt-1">
            {tickets.filter(t => t.status !== 'resolved').length}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-[#707777]/30 pb-2 overflow-x-auto">
        {[
          { id: 'dispatch', label: 'OPERATIONS RADAR', count: activeOrders.length },
          { id: 'fleet', label: 'FLEET REGISTRY', count: drivers.length },
          { id: 'support', label: 'SUPPORT DESK', count: tickets.length },
          { id: 'recruitment', label: 'RIDER APPLICATIONS', count: driverApplications.length },
          { id: 'analytics', label: 'INTERNAL ECONOMICS' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3.5 py-2 rounded-[6px] text-xs font-matter uppercase tracking-[0.12em] transition-colors ${
              activeTab === tab.id
                ? 'bg-[#003734] text-[#cbfffc] font-medium border border-[#00827c]'
                : 'text-[#bbc7c6] hover:bg-[#003734]/40'
            }`}
          >
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* 1. DISPATCH RADAR */}
      {activeTab === 'dispatch' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 card-deep space-y-4">
            <div className="flex justify-between items-center border-b border-[#707777]/30 pb-3">
              <div className="eyebrow-label text-[#edfffe]">ACTIVE QUEUE ({activeOrders.length})</div>
              <span className="text-[10px] font-mono text-[#cbfffc]">AUTO-ASSIGN ACTIVE</span>
            </div>

            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
              {activeOrders.map((o) => (
                <div
                  key={o.id}
                  className="p-4 rounded-[8px] bg-[#012624] border border-[#707777]/30 space-y-3"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-mono text-xs text-[#cbfffc]">{o.trackingNumber}</span>
                    <span className="text-[9px] font-matter uppercase tracking-[0.08em] px-2 py-0.5 rounded-[4px] bg-[#003734] text-[#ffffff]">
                      {o.status.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <div className="text-xs font-matter text-[#bbc7c6] space-y-1">
                    <div><strong className="text-[#ffffff]">Pickup:</strong> {o.pickupSuburb} ({o.pickupAddress})</div>
                    <div><strong className="text-[#ffffff]">Drop-off:</strong> {o.deliverySuburb} ({o.deliveryAddress})</div>
                  </div>

                  <div className="pt-2 border-t border-[#707777]/20 flex items-center justify-between gap-2">
                    <select
                      value={o.assignedDriverId || ''}
                      onChange={(e) => assignDriverToOrder(o.id, e.target.value)}
                      className="flex-1 px-2 py-1 bg-[#011d1c] border border-[#707777]/40 rounded-[4px] text-xs font-matter text-[#ffffff]"
                    >
                      {drivers.map(d => (
                        <option key={d.id} value={d.id} className="bg-[#012624]">
                          {d.name} ({d.onDuty ? 'Online' : 'Offline'})
                        </option>
                      ))}
                    </select>

                    <button
                      onClick={() => updateOrderStatus(o.id, 'delivered')}
                      className="px-2.5 py-1 bg-[#00827c] text-[#ffffff] rounded-[4px] text-[10px] font-matter uppercase tracking-[0.08em]"
                    >
                      Complete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 card-deep p-6 space-y-3">
            <div className="eyebrow-label text-[#edfffe]">BLOEMFONTEIN RADAR</div>
            <BloemfonteinMap height="520px" drivers={drivers} />
          </div>
        </div>
      )}

      {/* 2. FLEET */}
      {activeTab === 'fleet' && (
        <div className="card-deep space-y-6">
          <div className="eyebrow-label text-[#edfffe]">RIDER FLEET REGISTRY ({drivers.length})</div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {drivers.map((drv) => (
              <div
                key={drv.id}
                className="p-5 rounded-[8px] bg-[#012624] border border-[#707777]/30 space-y-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-[6px] bg-[#003734] border border-[#cbfffc] flex items-center justify-center font-matter font-medium text-sm text-[#ffffff]">
                    🏍
                  </div>
                  <div>
                    <div className="font-matter font-medium text-sm text-[#ffffff]">{drv.name}</div>
                    <div className="text-[10px] text-[#bbc7c6] font-mono">{drv.bikeReg}</div>
                  </div>
                </div>

                <div className="space-y-1 text-xs font-matter text-[#bbc7c6]">
                  <div className="flex justify-between">
                    <span>Duty:</span>
                    <span className={drv.onDuty ? 'text-[#cbfffc]' : 'text-[#707777]'}>
                      {drv.onDuty ? 'ONLINE' : 'OFFLINE'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Bike:</span>
                    <span className="text-[#ffffff]">{drv.bikeModel.split(' ')[0]}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Trips:</span>
                    <span className="text-[#ffffff]">{drv.totalDeliveries}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Rating:</span>
                    <span className="text-[#fde9ff]">★ {drv.rating} / 5</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Account:</span>
                    <span className={drv.accountStatus === 'suspended_under_review' ? 'text-rose-400 font-mono' : 'text-[#cbfffc] font-mono'}>
                      {(drv.accountStatus || 'active').replace(/_/g, ' ').toUpperCase()}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#707777]/20 flex flex-wrap justify-between items-center gap-2 text-xs">
                  <span className="font-mono text-[#fde9ff]">R{drv.earningsToday} today</span>
                  <div className="flex gap-1.5">
                    {drv.accountStatus === 'suspended_under_review' ? (
                      <button
                        type="button"
                        onClick={() => reinstateDriver(drv.id)}
                        className="px-2.5 py-1 rounded-[4px] bg-[#00827c] text-[#ffffff] text-[10px] font-mono uppercase"
                      >
                        Reinstate
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          flagDriverActivity(drv.id, 'Manual compliance review', 'warning', 'Management', true)
                        }
                        className="px-2.5 py-1 rounded-[4px] bg-rose-900/70 text-[#fde9ff] text-[10px] font-mono uppercase"
                      >
                        Suspend
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        flagAsScammerPermanent({
                          targetRole: 'driver',
                          targetId: drv.id,
                          saIdHash: drv.saIdHash,
                          maskedSaId: drv.maskedSaId,
                          fullName: drv.name,
                          email: drv.email,
                          phone: drv.phone,
                          reason: 'Confirmed scammer / fraudulent activity',
                        })
                      }
                      className="px-2.5 py-1 rounded-[4px] bg-black text-white text-[10px] font-mono uppercase"
                    >
                      Ban Scammer SA ID
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Database-Driven Insights & Banned SA IDs */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4">
            <div className="card-deep space-y-3">
              <div className="eyebrow-label">ADVISORY RULES &amp; INSIGHTS</div>
              {advisoryInsights.map((ins) => (
                <div key={ins.id} className="p-3 rounded-xl bg-white border border-zinc-200 space-y-1 text-xs">
                  <div className="flex justify-between font-semibold text-black">
                    <span>{ins.title}</span>
                    <span className="font-mono text-green-700">{ins.metric}</span>
                  </div>
                  <p className="text-zinc-600">{ins.recommendation}</p>
                </div>
              ))}
            </div>

            <div className="card-deep space-y-3">
              <div className="eyebrow-label">PERMANENTLY BANNED SA IDs ({bannedIdentities.length})</div>
              {bannedIdentities.length === 0 ? (
                <p className="text-xs text-zinc-600">No permanently banned scammers on record.</p>
              ) : (
                bannedIdentities.map((b) => (
                  <div key={b.saIdHash} className="p-3 rounded-xl bg-white border border-rose-300 space-y-1 text-xs">
                    <div className="flex justify-between font-mono text-black">
                      <span>{b.lastKnownName}</span>
                      <span className="text-rose-600">{b.maskedSaId}</span>
                    </div>
                    <p className="text-zinc-600">{b.reason}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. SUPPORT */}
      {activeTab === 'support' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 card-deep space-y-3">
            <div className="eyebrow-label text-[#edfffe] border-b border-[#707777]/30 pb-3">INCOMING TICKETS</div>
            <div className="space-y-2">
              {tickets.map((t) => (
                <div
                  key={t.id}
                  onClick={() => setSelectedTicketId(t.id)}
                  className={`p-3.5 rounded-[6px] border cursor-pointer transition-colors ${
                    selectedTicketId === t.id
                      ? 'border-[#cbfffc] bg-[#003734]'
                      : 'border-[#707777]/20 bg-[#012624]'
                  }`}
                >
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-[#ffffff]">{t.userName}</span>
                    <span className="text-[9px] uppercase font-mono text-[#cbfffc]">{t.status}</span>
                  </div>
                  <div className="text-xs text-[#bbc7c6] mt-1">{t.subject}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 card-deep space-y-4 flex flex-col justify-between">
            {selectedTicket ? (
              <>
                <div className="border-b border-[#707777]/30 pb-3">
                  <div className="flex justify-between items-center">
                    <h3 className="font-matter font-medium text-base text-[#ffffff]">{selectedTicket.subject}</h3>
                    <span className="font-mono text-xs text-[#cbfffc]">{selectedTicket.id}</span>
                  </div>
                  <p className="text-xs font-matter text-[#bbc7c6] mt-0.5">
                    User: {selectedTicket.userName} ({selectedTicket.userEmail})
                  </p>
                </div>

                <div className="space-y-3 max-h-[300px] overflow-y-auto p-2">
                  {selectedTicket.messages.map((m, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-[6px] text-xs font-matter max-w-[85%] ${
                        m.isAdmin
                          ? 'ml-auto bg-[#003734] border border-[#00827c] text-[#ffffff]'
                          : 'bg-[#012624] border border-[#707777]/30 text-[#bbc7c6]'
                      }`}
                    >
                      <div className="text-[9px] font-mono opacity-75 mb-1">{m.sender} ({m.time})</div>
                      <div>{m.text}</div>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleReplySubmit} className="pt-3 border-t border-[#707777]/30 flex gap-2">
                  <input
                    type="text"
                    value={replyMessage}
                    onChange={(e) => setReplyMessage(e.target.value)}
                    placeholder="Type dispatch response..."
                    className="flex-1 px-4 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                  />
                  <button
                    type="submit"
                    className="btn-aurora py-2.5 px-4 text-xs"
                  >
                    Reply
                  </button>
                </form>
              </>
            ) : (
              <div className="text-center py-12 text-[#bbc7c6] text-xs">Select ticket to view thread.</div>
            )}
          </div>
        </div>
      )}

      {/* 4. RECRUITMENT */}
      {activeTab === 'recruitment' && (
        <div className="card-deep space-y-4">
          <div className="eyebrow-label text-[#edfffe]">RIDER APPLICANTS ({driverApplications.length})</div>
          <div className="space-y-3">
            {driverApplications.map((app, idx) => (
              <div key={idx} className="p-4 rounded-[6px] bg-[#012624] border border-[#707777]/30 flex items-center justify-between">
                <div>
                  <div className="font-matter font-medium text-sm text-[#ffffff]">{app.name}</div>
                  <div className="text-xs font-matter text-[#bbc7c6] mt-0.5">
                    Tel: {app.phone} • ID: {app.idNumber} • Licence: {app.licenseCode} • Bike: {app.bikeDetails}
                  </div>
                  <span className="text-[10px] text-[#bbc7c6] font-mono">Applied on {app.date}</span>
                </div>

                <button
                  onClick={() => showToast(`Invited ${app.name} for road test at Bloemfontein hub`, 'success')}
                  className="btn-aurora py-1.5 px-3 text-xs"
                >
                  Approve
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. INTERNAL FINANCIALS */}
      {activeTab === 'analytics' && (
        <div className="card-kelp space-y-6">
          <div>
            <div className="eyebrow-label text-[#edfffe]">INTERNAL BUSINESS UNIT ECONOMICS</div>
            <h3 className="font-matter font-medium text-xl text-[#ffffff] mt-1">
              Platform Ledger
            </h3>
            <p className="text-xs font-matter text-[#bbc7c6] mt-0.5">
              Telemetry metrics isolated from public marketing pages.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-[8px] bg-[#012624] border border-[#707777]/30 space-y-1">
              <div className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#bbc7c6]">Gross Trip Volume</div>
              <div className="text-3xl font-matter font-medium text-[#ffffff]">R{totalRevenue}</div>
            </div>

            <div className="p-6 rounded-[8px] bg-[#012624] border border-[#707777]/30 space-y-1">
              <div className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#bbc7c6]">Rider Payout Pool (75%)</div>
              <div className="text-3xl font-matter font-medium text-[#cbfffc]">
                R{Math.round(totalRevenue * 0.75)}
              </div>
            </div>

            <div className="p-6 rounded-[8px] bg-[#012624] border border-[#707777]/30 space-y-1">
              <div className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#bbc7c6]">Platform Retained (25%)</div>
              <div className="text-3xl font-matter font-medium text-[#fde9ff]">
                R{Math.round(totalRevenue * 0.25)}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
