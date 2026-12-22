import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { BloemfonteinMap } from '../../components/common/BloemfonteinMap';
import { WazeNavigationModal } from '../../components/common/WazeNavigationModal';
import { StarRatingBadge } from '../../components/common/StarRatingBadge';
import { LocationConsentBar } from '../../components/common/LocationConsentBar';
import { SafetyReviewStream } from '../../components/common/SafetyReviewStream';
import { buildAutomatedDriverMessage } from '../../utils/driverMessaging';
import {
  ArrowUpRight,
  Phone,
  Navigation,
  LocateFixed,
  ShieldCheck,
  Users,
  Send,
  AlertTriangle,
  Check,
  X,
  Banknote,
  KeyRound,
  Copy,
  Clock
} from 'lucide-react';

export const DriverPortal: React.FC = () => {
  const { 
    drivers, 
    currentDriverId, 
    toggleDriverDuty, 
    toggleDriverWomenOnly,
    completeDriverInspection, 
    orders, 
    updateOrderStatus,
    updateDriverLocation,
    startEncryptedCall,
    respondToOrderAsDriver,
    cancelRideAsDriver,
    expireCommunicationTimerForDemo,
    sendOrderMessage,
    verifyOrderOtp,
    submitCustomerRatingByDriver,
    passengerProfile,
    addProfileReview,
    userLocation,
    advisoryInsights,
    showToast 
  } = useApp();

  const driver = drivers.find(d => d.id === currentDriverId) || drivers[0];
  const isSuspended = driver.accountStatus === 'suspended_under_review';
  
  const assignedOrder = orders.find(
    o => o.assignedDriverId === driver.id && o.status !== 'delivered' && o.status !== 'cancelled'
  );
  const recentDeliveredOrder = orders.find(
    o => o.assignedDriverId === driver.id && o.status === 'delivered' && !o.driverRatedCustomer
  );

  const [showPodModal, setShowPodModal] = useState(false);
  const [showWazeModal, setShowWazeModal] = useState(false);
  const [showFareModal, setShowFareModal] = useState(false);
  const [fareAddZar, setFareAddZar] = useState(25);
  const [fareReason, setFareReason] = useState('Extra passenger capacity / peak traffic');
  const [otpInput, setOtpInput] = useState('');
  const [driverMessage, setDriverMessage] = useState('');
  const [liveGpsActive, setLiveGpsActive] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [customWomenPrice, setCustomWomenPrice] = useState<number>(150);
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

  // Stream real device GPS to client tracking when enabled
  useEffect(() => {
    if (!liveGpsActive || typeof navigator === 'undefined' || !navigator.geolocation) {
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        updateDriverLocation(driver.id, pos.coords.latitude, pos.coords.longitude);
      },
      () => {
        showToast('Device GPS unavailable; using Bloemfontein corridor telemetry.', 'warning');
        setLiveGpsActive(false);
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [liveGpsActive, driver.id]);

  // Auto-populate automated driver greeting whenever order/driver changes
  useEffect(() => {
    if (!assignedOrder) return;
    const { text } = buildAutomatedDriverMessage(driver.name, driver.currentLocation, assignedOrder);
    setDriverMessage(text);
  }, [assignedOrder?.id, driver.name]);

  // Live communication countdown watcher for Driver HUD
  useEffect(() => {
    if (!assignedOrder?.communicationDeadlineAt || assignedOrder.status === 'cancelled' || assignedOrder.status === 'delivered') {
      setSecondsLeft(null);
      return;
    }
    const tick = () => {
      setSecondsLeft(Math.max(0, Math.ceil((assignedOrder.communicationDeadlineAt! - Date.now()) / 1000)));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [assignedOrder?.communicationDeadlineAt, assignedOrder?.status]);

  const handleSendDriverMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignedOrder || !driverMessage.trim()) return;
    await sendOrderMessage(assignedOrder.id, driver.name, 'driver', driverMessage);
  };

  const handleFareSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignedOrder) return;
    respondToOrderAsDriver(assignedOrder.id, driver.id, 'fare_requested', {
      additionalZar: fareAddZar,
      reason: fareReason,
    });
    setShowFareModal(false);
  };

  return (
    <div className="max-w-xl mx-auto px-6 py-8 space-y-6">
      <LocationConsentBar />
      
      {/* Mobile HUD Top Card */}
      <div className="card-kelp space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={driver.avatar}
              alt={driver.name}
              className="w-12 h-12 rounded-[8px] object-cover border border-[#cbfffc]"
            />
            <div>
              <div className="font-matter font-medium text-base text-[#ffffff] flex flex-wrap items-center gap-2">
                <span>{driver.name}</span>
                <StarRatingBadge rating={driver.rating} />
              </div>
              <div className="text-[10px] text-[#bbc7c6] font-mono mt-0.5">
                {driver.bikeReg} • {driver.carModel || driver.bikeModel} •{' '}
                <span className="text-[#fde9ff]">
                  {(driver.carComfortTier || 'standard').replace('_', ' ').toUpperCase()}
                </span>{' '}
                •{' '}
                <span className={isSuspended ? 'text-rose-400' : 'text-[#cbfffc]'}>
                  {(driver.accountStatus || 'active').replace(/_/g, ' ').toUpperCase()}
                </span>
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

        {/* Women-Only Toggle & Referral Link */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#707777]/20">
          {driver.gender === 'female' ? (
            <button
              type="button"
              onClick={() => toggleDriverWomenOnly(driver.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] text-[10px] font-mono uppercase border transition-colors ${
                driver.womenOnlyMode
                  ? 'bg-[#003734] border-[#cbfffc] text-[#cbfffc]'
                  : 'bg-[#011d1c] border-[#707777]/40 text-[#bbc7c6]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{driver.womenOnlyMode ? 'Women-Only: ON' : 'Women-Only: OFF'}</span>
            </button>
          ) : (
            <span className="text-[10px] font-mono text-[#bbc7c6]">Comfort {driver.comfortRating ?? 4.7}★</span>
          )}

          {driver.referralCode && (
            <button
              type="button"
              onClick={() => {
                const url = `${window.location.origin}/?ref=${driver.referralCode}`;
                navigator.clipboard?.writeText(url);
                showToast(`Driver referral link copied (${driver.referralCode})!`, 'success', {
                  title: 'SwiftMoto Promo',
                });
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[#011d1c] border border-[#707777]/40 text-[10px] font-mono text-[#edfffe] hover:border-[#cbfffc]"
            >
              <Copy className="w-3 h-3 text-[#cbfffc]" />
              <span>Promo: {driver.referralCode}</span>
            </button>
          )}
        </div>

        {/* Telemetry Numbers */}
        <div className="pt-3 border-t border-[#707777]/30 grid grid-cols-3 gap-2 text-center">
          <div className="bg-[#011d1c] p-2.5 rounded-[6px]">
            <div className="text-[9px] font-matter uppercase tracking-[0.12em] text-[#edfffe]">In-App Account</div>
            <div className="font-matter font-medium text-lg text-[#fde9ff]">R{driver.accountBalanceZar ?? driver.earningsToday}</div>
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

      {/* Account Flagged / Suspended Under Review Banner */}
      {isSuspended && (
        <div className="bg-[#011d1c] border border-rose-700 rounded-[10px] p-4 space-y-2 swift-fade-scale">
          <div className="flex items-center gap-2 text-xs font-matter font-medium uppercase tracking-[0.12em] text-[#fde9ff]">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            <span>Account Suspended — Under Review</span>
          </div>
          <p className="text-xs font-matter text-[#bbc7c6]">
            Your driver account has been flagged for safety/policy review. You cannot accept new orders until Management clears your account.
          </p>
          {(driver.flagReports || []).slice(0, 2).map((flag) => (
            <div key={flag.id} className="text-[11px] font-mono text-[#edfffe] bg-[#003734] px-3 py-2 rounded-[6px]">
              [{flag.timestamp}] {flag.reason} (Reported by {flag.reportedBy})
            </div>
          ))}
        </div>
      )}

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

          {/* Passenger Profile Card & Disclosed Passenger Count */}
          <div className="bg-[#012624] border border-[#707777]/40 rounded-[10px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {passengerProfile.avatar && (
                <img
                  src={passengerProfile.avatar}
                  alt={assignedOrder.customerName}
                  className="w-12 h-12 rounded-[8px] object-cover border border-[#fde9ff]/70 flex-shrink-0"
                />
              )}
              <div className="space-y-1">
                <div className="eyebrow-label text-[#edfffe]">PASSENGER PROFILE</div>
                <div className="font-matter font-medium text-sm text-[#ffffff] flex flex-wrap items-center gap-2">
                  <span>{assignedOrder.customerName}</span>
                  <StarRatingBadge rating={assignedOrder.customerRatingAvg ?? 4.9} />
                </div>
                <div className="text-[11px] font-mono text-[#bbc7c6]">
                  {assignedOrder.customerTotalTrips ?? 24} rides • Fare: R{assignedOrder.totalZar} •{' '}
                  <span className={assignedOrder.paidToDriverAccount ? 'text-[#cbfffc]' : 'text-[#fde9ff]'}>
                    {assignedOrder.paidToDriverAccount ? 'Paid to Your Account ✓' : 'Awaiting In-App Payment'}
                  </span>
                </div>
                <div className="text-[10px] font-mono text-[#edfffe]">
                  Gender: {(assignedOrder.passengerGender || 'female').toUpperCase()}
                  {assignedOrder.hasMaleCompanion ? ' • With Male Companion' : ''}
                </div>
              </div>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-[#011d1c] border border-[#00827c] text-xs font-mono text-[#cbfffc] self-start sm:self-center">
              <Users className="w-3.5 h-3.5" />
              <span>
                {assignedOrder.passengerCount && assignedOrder.passengerCount > 0
                  ? `${assignedOrder.passengerCount} Passenger${assignedOrder.passengerCount > 1 ? 's' : ''}`
                  : '1 Passenger'}
              </span>
            </div>
          </div>

          {/* Passenger Safety Reviews Stream */}
          <SafetyReviewStream
            title="Passenger Safety Review Stream"
            reviews={passengerProfile.reviews}
            canPost={true}
            onPostReview={(rating, comment) =>
              addProfileReview('passenger', passengerProfile.id, {
                reviewerName: driver.name,
                reviewerRole: 'driver',
                rating,
                comment,
                trackingNumber: assignedOrder.trackingNumber,
              })
            }
          />

          {/* Women-Only Policy Controls (Reject Male / Male Companion or Name Custom Price) */}
          {driver.gender === 'female' &&
            (assignedOrder.passengerGender === 'male' || assignedOrder.hasMaleCompanion) && (
              <div className="p-3.5 rounded-[10px] bg-rose-950/35 border border-rose-700/70 space-y-2.5">
                <div className="text-xs font-matter font-medium text-[#fde9ff]">
                  Women-Only Policy Notice: Male Passenger / Male Companion Detected
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => cancelRideAsDriver(assignedOrder.id, driver.id, 'male_passenger_policy')}
                    className="px-3 py-2 rounded-[6px] bg-rose-800 hover:bg-rose-700 text-[#ffffff] text-xs font-matter"
                  >
                    Reject (Women-Only Right)
                  </button>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={assignedOrder.totalZar + 10}
                      value={customWomenPrice}
                      onChange={(e) => setCustomWomenPrice(Number(e.target.value))}
                      className="w-24 px-2.5 py-2 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs font-mono text-[#ffffff]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        cancelRideAsDriver(assignedOrder.id, driver.id, 'male_passenger_policy', customWomenPrice)
                      }
                      className="btn-kelp !py-2 !px-3 text-xs border border-[#00827c]"
                    >
                      Name Price (R{customWomenPrice})
                    </button>
                  </div>
                </div>
              </div>
            )}

          {/* Communication Response Countdown Timer */}
          {secondsLeft !== null && (
            <div className="p-3 rounded-[8px] bg-[#011d1c] border border-[#fde9ff]/50 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-[#fde9ff] font-mono">
                <Clock className="w-3.5 h-3.5" />
                <span>
                  Passenger Reply Timer: {Math.floor(secondsLeft / 60)}:{(secondsLeft % 60).toString().padStart(2, '0')}
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => expireCommunicationTimerForDemo(assignedOrder.id)}
                  className="px-2.5 py-1 rounded-[4px] bg-[#012624] border border-[#707777]/40 text-[10px] font-mono text-[#bbc7c6] hover:text-[#ffffff]"
                >
                  Simulate Timeout
                </button>
                <button
                  type="button"
                  onClick={() => cancelRideAsDriver(assignedOrder.id, driver.id, 'passenger_unresponsive')}
                  className="px-2.5 py-1 rounded-[4px] bg-rose-900/70 text-[10px] font-mono text-[#fde9ff]"
                >
                  Cancel (Unresponsive)
                </button>
              </div>
            </div>
          )}

          {/* Driver Accept / Decline / Price Cancel / Mid-Pickup Cancel */}
          {(!assignedOrder.driverDecision || assignedOrder.driverDecision === 'pending') && !isSuspended && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => respondToOrderAsDriver(assignedOrder.id, driver.id, 'accepted')}
                className="btn-aurora py-2.5 px-3 text-xs justify-center"
              >
                <Check className="w-4 h-4" />
                <span>Accept</span>
              </button>
              <button
                type="button"
                onClick={() => setShowFareModal(true)}
                className="btn-kelp py-2.5 px-3 text-xs border border-[#00827c] justify-center"
              >
                <Banknote className="w-4 h-4 text-[#fde9ff]" />
                <span>Request +R</span>
              </button>
              <button
                type="button"
                onClick={() => cancelRideAsDriver(assignedOrder.id, driver.id, 'price_unsatisfied')}
                className="py-2.5 px-3 rounded-[6px] bg-[#011d1c] border border-rose-800 text-[#fde9ff] hover:bg-rose-950/60 text-xs font-matter flex items-center justify-center gap-1.5 min-h-[44px] transition-colors"
              >
                <X className="w-4 h-4" />
                <span>Cancel (Price)</span>
              </button>
            </div>
          )}

          {assignedOrder.driverDecision === 'accepted' && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => cancelRideAsDriver(assignedOrder.id, driver.id, 'mid_pickup_other')}
                className="text-[11px] font-mono text-rose-300 hover:text-rose-200 underline"
              >
                Cancel Mid-Pickup (Auto-Reassigns Next Driver)
              </button>
            </div>
          )}

          {assignedOrder.fareAdjustmentRequest && (
            <div className="p-3 rounded-[8px] bg-[#011d1c] border border-[#fde9ff]/40 text-xs font-matter flex items-center justify-between gap-2">
              <span className="text-[#fde9ff]">
                Fare Request (+R{assignedOrder.fareAdjustmentRequest.additionalZar}):{' '}
                <strong className="uppercase">{assignedOrder.fareAdjustmentRequest.status}</strong>
              </span>
              <span className="text-[10px] font-mono text-[#bbc7c6]">
                {assignedOrder.fareAdjustmentRequest.reason}
              </span>
            </div>
          )}

          <div className="bg-[#011d1c] p-4 rounded-[8px] space-y-2 text-xs font-matter">
            <div>
              <span className="text-[#bbc7c6]">Pickup:</span>
              <div className="text-[#ffffff] font-medium">{assignedOrder.pickupSuburb} ({assignedOrder.pickupAddress})</div>
            </div>
            <div>
              <span className="text-[#bbc7c6]">Drop-off:</span>
              <div className="text-[#ffffff] font-medium">{assignedOrder.deliverySuburb} ({assignedOrder.deliveryAddress})</div>
              <div className="text-[#bbc7c6] mt-0.5">Recipient: {assignedOrder.recipientName} (Line Protected)</div>
            </div>
          </div>

          {/* Automated & Custom Driver Greeting Composer */}
          <form onSubmit={handleSendDriverMessage} className="bg-[#011d1c] border border-[#707777]/30 rounded-[10px] p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="eyebrow-label text-[#edfffe]">MESSAGE PASSENGER (EMAIL + APP)</span>
              <button
                type="button"
                onClick={() => {
                  const { text } = buildAutomatedDriverMessage(driver.name, driver.currentLocation, assignedOrder);
                  setDriverMessage(text);
                }}
                className="text-[10px] font-mono text-[#cbfffc] hover:underline"
              >
                Auto-Calculate ETA
              </button>
            </div>
            <textarea
              value={driverMessage}
              onChange={(e) => setDriverMessage(e.target.value)}
              rows={3}
              className="w-full p-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs font-matter text-[#ffffff] focus:outline-none focus:border-[#cbfffc]"
            />
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-mono text-[#bbc7c6]">
                Sent via Resend Email & SwiftMoto Alert
              </span>
              <button type="submit" className="btn-kelp py-2 px-3 text-xs border border-[#00827c]">
                <Send className="w-3.5 h-3.5 text-[#cbfffc]" />
                <span>Send Message</span>
              </button>
            </div>
          </form>

          {/* OTP Verification Box */}
          {!assignedOrder.otpVerified && (
            <div className="bg-[#012624] border border-[#707777]/40 rounded-[8px] p-3 flex flex-col sm:flex-row sm:items-center gap-2">
              <div className="flex items-center gap-2 text-xs font-matter text-[#edfffe] flex-1">
                <KeyRound className="w-4 h-4 text-[#cbfffc]" />
                <span>Verify Passenger OTP:</span>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                  placeholder="4-digit OTP"
                  className="w-28 px-3 py-2 bg-[#011d1c] border border-[#707777]/40 rounded-[6px] text-xs font-mono text-[#ffffff] focus:outline-none focus:border-[#cbfffc]"
                />
                <button
                  type="button"
                  onClick={() => verifyOrderOtp(assignedOrder.id, otpInput)}
                  className="btn-aurora py-2 px-3 text-xs"
                >
                  Verify
                </button>
              </div>
            </div>
          )}

          {/* Waze Navigation & Encrypted Client Call */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setShowWazeModal(true)}
              className="btn-kelp py-2.5 px-3 text-xs border border-[#00827c] justify-center"
            >
              <Navigation className="w-4 h-4 text-[#cbfffc]" />
              <span>Navigate with Waze</span>
            </button>
            <button
              type="button"
              onClick={() => startEncryptedCall({ order: assignedOrder, callerRole: 'driver' })}
              className="btn-kelp py-2.5 px-3 text-xs border border-[#00827c] justify-center"
            >
              <Phone className="w-4 h-4 text-[#cbfffc]" />
              <span>Call Client (Encrypted)</span>
              <ShieldCheck className="w-3.5 h-3.5 text-[#fde9ff]" />
            </button>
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

      {/* Rate Recent Passenger (5 Stars) */}
      {recentDeliveredOrder && (
        <div className="card-deep border border-[#00827c] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="eyebrow-label text-[#edfffe]">RATE PASSENGER</div>
            <div className="text-xs font-matter text-[#ffffff] mt-0.5">
              How was {recentDeliveredOrder.customerName} on {recentDeliveredOrder.trackingNumber}?
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => submitCustomerRatingByDriver(recentDeliveredOrder.id, star)}
                className="px-2.5 py-1.5 rounded-[6px] bg-[#012624] border border-[#707777]/40 hover:border-[#cbfffc] text-xs font-mono text-[#fde9ff]"
              >
                {star}★
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Database-Driven Driver Advice & Rules Insights */}
      <div className="card-deep space-y-3">
        <div className="eyebrow-label">ADVISORY RULES &amp; DRIVER INSIGHTS (FROM APP DATABASE)</div>
        <div className="space-y-2">
          {advisoryInsights.slice(0, 3).map((ins) => (
            <div
              key={ins.id}
              className="p-3 rounded-xl bg-white border border-zinc-200 flex items-start justify-between gap-3 text-xs"
            >
              <div className="space-y-0.5">
                <div className="font-matter font-semibold text-black">{ins.title}</div>
                <p className="text-zinc-600">{ins.recommendation}</p>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-green-50 border border-green-600/40 text-[10px] font-mono text-green-700 whitespace-nowrap">
                {ins.metric}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Radar Map & Live GPS Broadcast */}
      <div className="card-deep p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="eyebrow-label text-[#edfffe]">DISPATCH RADAR (LIVE GPS)</div>
          <button
            type="button"
            onClick={() => {
              const next = !liveGpsActive;
              setLiveGpsActive(next);
              showToast(
                next ? 'Live GPS location sharing active for passenger.' : 'Live GPS sharing paused.',
                next ? 'success' : 'info'
              );
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] text-[10px] font-mono uppercase tracking-[0.1em] border transition-colors ${
              liveGpsActive
                ? 'bg-[#003734] border-[#cbfffc] text-[#cbfffc]'
                : 'bg-[#012624] border-[#707777]/40 text-[#bbc7c6] hover:text-[#ffffff]'
            }`}
          >
            <LocateFixed className="w-3 h-3" />
            <span>{liveGpsActive ? 'GPS LIVE' : 'Share Live GPS'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono">
          <div className="p-2.5 rounded-[6px] bg-[#012624] border border-[#00827c]/50 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#cbfffc] animate-pulse" />
            <div>
              <div className="text-[9px] text-[#cbfffc] uppercase">Driver GPS</div>
              <div className="text-[#ffffff]">
                {driver.currentLocation.lat.toFixed(5)}, {driver.currentLocation.lng.toFixed(5)}
              </div>
            </div>
          </div>
          <div className="p-2.5 rounded-[6px] bg-[#012624] border border-[#fde9ff]/40 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#fde9ff] animate-pulse" />
            <div>
              <div className="text-[9px] text-[#fde9ff] uppercase">Passenger GPS</div>
              <div className="text-[#ffffff]">
                {assignedOrder?.passengerLocation
                  ? `${assignedOrder.passengerLocation.lat.toFixed(5)}, ${assignedOrder.passengerLocation.lng.toFixed(5)}`
                  : 'Waiting for ride'}
              </div>
            </div>
          </div>
        </div>

        <BloemfonteinMap height="240px" activeOrder={assignedOrder} userLocation={userLocation} interactive={false} />
      </div>

      {assignedOrder && (
        <WazeNavigationModal
          order={assignedOrder}
          isOpen={showWazeModal}
          onClose={() => setShowWazeModal(false)}
          onLaunchWaze={(leg) =>
            showToast(`Waze route opened for ${leg === 'pickup' ? 'Pickup' : 'Drop-off'}.`, 'info')
          }
        />
      )}

      {/* REQUEST MORE MONEY MODAL */}
      {showFareModal && assignedOrder && (
        <div className="fixed inset-0 bg-[#011d1c]/90 backdrop-blur-md z-[1200] flex items-end sm:items-center justify-center p-4">
          <div className="swift-slide-up card-kelp border border-[#00827c] max-w-md w-full p-6 space-y-4">
            <h3 className="font-matter font-medium text-lg text-[#ffffff]">
              Request Fare Adjustment ({assignedOrder.trackingNumber})
            </h3>
            <form onSubmit={handleFareSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-matter text-[#bbc7c6] mb-1.5">Additional Amount (ZAR)</label>
                <div className="grid grid-cols-3 gap-2 mb-2">
                  {[15, 25, 40].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setFareAddZar(amt)}
                      className={`py-2 rounded-[6px] text-xs font-mono border ${
                        fareAddZar === amt
                          ? 'bg-[#012624] border-[#cbfffc] text-[#cbfffc]'
                          : 'bg-[#011d1c] border-[#707777]/40 text-[#bbc7c6]'
                      }`}
                    >
                      +R{amt}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min={5}
                  max={500}
                  value={fareAddZar}
                  onChange={(e) => setFareAddZar(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs font-mono text-[#ffffff]"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Reason for Passenger</label>
                <input
                  type="text"
                  value={fareReason}
                  onChange={(e) => setFareReason(e.target.value)}
                  className="w-full px-3 py-2 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                  required
                />
              </div>
              <div className="pt-2 flex gap-2">
                <button type="button" onClick={() => setShowFareModal(false)} className="flex-1 btn-kelp">
                  Cancel
                </button>
                <button type="submit" className="flex-1 btn-aurora">
                  Send Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* POD MODAL */}
      {showPodModal && (
        <div className="fixed inset-0 bg-[#011d1c]/90 backdrop-blur-md z-[1200] flex items-center justify-center p-4">
          <div className="swift-slide-up card-kelp max-w-md w-full p-6 space-y-4">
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
        <div className="fixed inset-0 bg-[#011d1c]/90 backdrop-blur-md z-[1200] flex items-center justify-center p-4">
          <div className="swift-slide-up card-kelp max-w-md w-full p-6 space-y-4">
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
