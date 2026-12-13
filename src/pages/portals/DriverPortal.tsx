import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { BloemfonteinMap } from '../../components/common/BloemfonteinMap';
import { ArrowUpRight, Phone, CheckCircle2 } from 'lucide-react';

export const DriverPortal: React.FC = () => {
  const { 
    drivers, 
    currentDriverId, 
    toggleDriverDuty, 
    completeDriverInspection, 
    orders, 
    updateOrderStatus,
    showToast 
  } = useApp();

  const driver = drivers.find(d => d.id === currentDriverId) || drivers[0];
  
  const assignedOrder = orders.find(
    o => o.assignedDriverId === driver.id && o.status !== 'delivered' && o.status !== 'cancelled'
  );

  const [showPodModal, setShowPodModal] = useState(false);
  const [podRecipientName, setPodRecipientName] = useState(assignedOrder ? assignedOrder.recipientName : '');
  const [podNotes, setPodNotes] = useState('Delivered directly to recipient');
  const [showInspectionModal, setShowInspectionModal] = useState(false);
  const [checklist, setChecklist] = useState({
    helmet: true,
    brakes: true,
    tyres: true,
    cargoBox: true,
  });

  const handleToggleOnline = () => {
    toggleDriverDuty(driver.id);
  };

  const handleUpdateStatus = (newStatus: any) => {
    if (!assignedOrder) return;
    updateOrderStatus(assignedOrder.id, newStatus);
  };

  const handleCompletePod = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignedOrder) return;

    updateOrderStatus(assignedOrder.id, 'delivered', {
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      recipientName: podRecipientName,
      photoUrl: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=300&auto=format&fit=crop&q=80',
      notes: podNotes
    });

    setShowPodModal(false);
    showToast(`Delivery logged! Credited R${Math.round(assignedOrder.totalZar * 0.75)} to driver ledger.`, 'success');
  };

  const handleInspectionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    completeDriverInspection(driver.id);
    setShowInspectionModal(false);
  };

  return (
    <div className="max-w-xl mx-auto px-6 py-8 space-y-6">
      
      {/* Mobile HUD Top Card */}
      <div className="card-kelp space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-[6px] bg-[#012624] border border-[#cbfffc] flex items-center justify-center font-matter font-medium text-lg text-[#ffffff]">
              🏍
            </div>
            <div>
              <div className="font-matter font-medium text-base text-[#ffffff]">
                {driver.name} <span className="text-[#fde9ff] text-xs font-normal">★ {driver.rating}</span>
              </div>
              <div className="text-[10px] text-[#bbc7c6] font-mono">
                {driver.bikeReg} • {driver.bikeModel.split(' ')[0]}
              </div>
            </div>
          </div>

          <button
            onClick={handleToggleOnline}
            className={`px-3 py-1.5 rounded-[6px] text-xs font-matter uppercase tracking-[0.12em] font-medium transition-colors ${
              driver.onDuty
                ? 'bg-[#cbfffc] text-[#012624]'
                : 'bg-[#012624] text-[#bbc7c6] border border-[#707777]/40'
            }`}
          >
            {driver.onDuty ? 'ONLINE' : 'GO ONLINE'}
          </button>
        </div>

        {/* Telemetry Numbers */}
        <div className="pt-3 border-t border-[#707777]/30 grid grid-cols-3 gap-2 text-center">
          <div className="bg-[#011d1c] p-2.5 rounded-[6px]">
            <div className="text-[9px] font-matter uppercase tracking-[0.12em] text-[#edfffe]">Today Total</div>
            <div className="font-matter font-medium text-lg text-[#fde9ff]">R{driver.earningsToday}</div>
          </div>
          <div className="bg-[#011d1c] p-2.5 rounded-[6px]">
            <div className="text-[9px] font-matter uppercase tracking-[0.12em] text-[#edfffe]">Week Total</div>
            <div className="font-matter font-medium text-lg text-[#ffffff]">R{driver.earningsWeek}</div>
          </div>
          <div className="bg-[#011d1c] p-2.5 rounded-[6px]">
            <div className="text-[9px] font-matter uppercase tracking-[0.12em] text-[#edfffe]">Checklist</div>
            <div className="font-matter font-medium text-xs text-[#cbfffc] mt-1">
              {driver.preTripInspectionPassed ? 'PASSED ✓' : 'PENDING'}
            </div>
          </div>
        </div>
      </div>

      {/* Safety Inspection Banner */}
      {!driver.preTripInspectionPassed && (
        <div className="bg-[#003734] border border-[#707777] rounded-[8px] p-4 flex items-center justify-between">
          <div className="text-xs font-matter text-[#bbc7c6]">
            Pre-trip motorcycle checklist required before accepting dispatches.
          </div>
          <button
            onClick={() => setShowInspectionModal(true)}
            className="btn-aurora py-1.5 px-3 text-xs"
          >
            Inspect
          </button>
        </div>
      )}

      {/* ACTIVE MISSION */}
      {assignedOrder ? (
        <div className="card-kelp border border-[#00827c] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#707777]/30">
            <span className="text-xs font-mono text-[#cbfffc]">
              {assignedOrder.trackingNumber}
            </span>
            <span className="text-[10px] font-matter uppercase tracking-[0.12em] px-2 py-0.5 rounded-[4px] bg-[#012624] text-[#ffffff]">
              {assignedOrder.status.replace(/_/g, ' ')}
            </span>
          </div>

          <div className="bg-[#011d1c] p-4 rounded-[8px] space-y-2 text-xs font-matter">
            <div>
              <span className="text-[#bbc7c6]">Pickup:</span>
              <div className="text-[#ffffff] font-medium">{assignedOrder.pickupSuburb} ({assignedOrder.pickupAddress})</div>
            </div>
            <div>
              <span className="text-[#bbc7c6]">Drop-off:</span>
              <div className="text-[#ffffff] font-medium">{assignedOrder.deliverySuburb} ({assignedOrder.deliveryAddress})</div>
              <div className="text-[#bbc7c6] mt-0.5">Recipient: {assignedOrder.recipientName} ({assignedOrder.recipientPhone})</div>
            </div>
          </div>

          {/* Action Trigger */}
          <div className="pt-2">
            {assignedOrder.status === 'assigned' && (
              <button
                onClick={() => handleUpdateStatus('rider_en_route_pickup')}
                className="w-full btn-aurora"
              >
                <span>Start Route to Pickup</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            )}

            {assignedOrder.status === 'rider_en_route_pickup' && (
              <button
                onClick={() => handleUpdateStatus('collected')}
                className="w-full btn-kelp"
              >
                <span>Confirm Parcel Collected</span>
              </button>
            )}

            {assignedOrder.status === 'collected' && (
              <button
                onClick={() => handleUpdateStatus('in_transit')}
                className="w-full btn-aurora"
              >
                <span>Start Transit to Destination</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            )}

            {assignedOrder.status === 'in_transit' && (
              <button
                onClick={() => setShowPodModal(true)}
                className="w-full btn-aurora"
              >
                <span>Upload Proof of Delivery (Complete)</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="card-deep text-center py-10 space-y-2">
          <div className="eyebrow-label text-[#edfffe] justify-center">
            {driver.onDuty ? 'SCANNING DISPATCH RADAR...' : 'TERMINAL OFFLINE'}
          </div>
          <p className="text-xs font-matter text-[#bbc7c6] max-w-xs mx-auto">
            {driver.onDuty ? 'Station near commercial hubs for immediate order allocation.' : 'Toggle ONLINE above to receive delivery trips.'}
          </p>
        </div>
      )}

      {/* Radar Map */}
      <div className="card-deep p-4 space-y-2">
        <div className="eyebrow-label text-[#edfffe]">DISPATCH RADAR</div>
        <BloemfonteinMap height="240px" activeOrder={assignedOrder} interactive={false} />
      </div>

      {/* POD MODAL */}
      {showPodModal && (
        <div className="fixed inset-0 bg-[#011d1c]/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="card-kelp max-w-md w-full p-6 space-y-4">
            <h3 className="font-matter font-medium text-lg text-[#ffffff]">Proof of Delivery (POD)</h3>
            <form onSubmit={handleCompletePod} className="space-y-3">
              <div>
                <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Recipient Name</label>
                <input
                  type="text"
                  value={podRecipientName}
                  onChange={(e) => setPodRecipientName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Handover Notes</label>
                <input
                  type="text"
                  value={podNotes}
                  onChange={(e) => setPodNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowPodModal(false)}
                  className="flex-1 btn-kelp"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 btn-aurora"
                >
                  Confirm Handover
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* INSPECTION MODAL */}
      {showInspectionModal && (
        <div className="fixed inset-0 bg-[#011d1c]/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="card-kelp max-w-md w-full p-6 space-y-4">
            <h3 className="font-matter font-medium text-lg text-[#ffffff]">Pre-Trip Motorcycle Inspection</h3>
            <form onSubmit={handleInspectionSubmit} className="space-y-2.5 text-xs font-matter text-[#bbc7c6]">
              <label className="flex items-center gap-2 p-2 rounded-[6px] bg-[#012624] cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.helmet}
                  onChange={(e) => setChecklist({ ...checklist, helmet: e.target.checked })}
                  className="rounded-[4px] bg-[#011d1c] border-[#707777]"
                />
                <span className="text-[#ffffff]">Certified Helmet & Protective Gear</span>
              </label>

              <label className="flex items-center gap-2 p-2 rounded-[6px] bg-[#012624] cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.brakes}
                  onChange={(e) => setChecklist({ ...checklist, brakes: e.target.checked })}
                  className="rounded-[4px] bg-[#011d1c] border-[#707777]"
                />
                <span className="text-[#ffffff]">Brakes Responsive & Fluid Full</span>
              </label>

              <label className="flex items-center gap-2 p-2 rounded-[6px] bg-[#012624] cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.tyres}
                  onChange={(e) => setChecklist({ ...checklist, tyres: e.target.checked })}
                  className="rounded-[4px] bg-[#011d1c] border-[#707777]"
                />
                <span className="text-[#ffffff]">Tyre Pressure & Tread Condition</span>
              </label>

              <label className="flex items-center gap-2 p-2 rounded-[6px] bg-[#012624] cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.cargoBox}
                  onChange={(e) => setChecklist({ ...checklist, cargoBox: e.target.checked })}
                  className="rounded-[4px] bg-[#011d1c] border-[#707777]"
                />
                <span className="text-[#ffffff]">Cargo Top-Box Lock & Weather Seal Tight</span>
              </label>

              <button
                type="submit"
                className="btn-aurora w-full mt-3"
              >
                Sign Checklist
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
