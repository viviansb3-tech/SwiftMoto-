import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { BloemfonteinMap } from '../components/common/BloemfonteinMap';
import { StarRatingBadge } from '../components/common/StarRatingBadge';
import { LocationConsentBar } from '../components/common/LocationConsentBar';
import { SafetyReviewStream } from '../components/common/SafetyReviewStream';
import { fetchRoadRoute, estimateEtaFromSpeed } from '../utils/geoLocation';
import { resolveSuburbCoordinates } from '../utils/navigation';
import { 
  Search, 
  Phone, 
  MessageSquare, 
  Share2,
  Star,
  ShieldCheck,
  Navigation,
  Flag,
  KeyRound,
  Users,
  Send,
  LocateFixed
} from 'lucide-react';
import { maskPhoneNumber } from '../utils/encryptedCall';

export const LiveTrackingPage: React.FC = () => {
  const {
    orders,
    drivers,
    selectedTrackingId,
    setSelectedTrackingId,
    submitOrderRating,
    startEncryptedCall,
    respondToFareAdjustment,
    sendOrderMessage,
    flagDriverActivity,
    payDriverInApp,
    updatePassengerLocation,
    passengerProfile,
    addProfileReview,
    userLocation,
    flagAsScammerPermanent,
    showToast
  } = useApp();
  const [searchInput, setSearchInput] = useState(selectedTrackingId || '');
  const [ratingVal, setRatingVal] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [showFlagModal, setShowFlagModal] = useState(false);
  const [flagReason, setFlagReason] = useState('Unsafe driving or route deviation');
  const [passengerReply, setPassengerReply] = useState('');
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [paxGpsActive, setPaxGpsActive] = useState(false);
  const [roadStats, setRoadStats] = useState<{
    roadDistanceKm: number;
    speedKmh: number;
    etaMins: number;
    coords: [number, number][];
  } | null>(null);

  const currentOrder = orders.find(
    o => o.trackingNumber.toLowerCase() === (selectedTrackingId || '').toLowerCase() ||
         o.id.toLowerCase() === (selectedTrackingId || '').toLowerCase()
  ) || orders[0];

  const assignedDriver = drivers.find(d => d.id === currentOrder?.assignedDriverId);

  // Compute OSRM road route, distance & speed-based ETA
  useEffect(() => {
    if (!currentOrder) return;
    const driverLoc = currentOrder.currentLocation || assignedDriver?.currentLocation;
    if (!driverLoc) return;
    const destCoords = resolveSuburbCoordinates(
      currentOrder.status === 'assigned' || currentOrder.status === 'rider_en_route_pickup'
        ? currentOrder.pickupSuburb
        : currentOrder.deliverySuburb
    );
    const driverSpeed = assignedDriver?.speedKmh || 38;
    let active = true;
    fetchRoadRoute(driverLoc, destCoords).then((route) => {
      if (!active) return;
      setRoadStats({
        roadDistanceKm: route.roadDistanceKm,
        speedKmh: driverSpeed,
        etaMins: estimateEtaFromSpeed(route.roadDistanceKm, driverSpeed),
        coords: route.coordinates,
      });
    });
    return () => {
      active = false;
    };
  }, [currentOrder?.id, currentOrder?.status, assignedDriver?.speedKmh]);

  useEffect(() => {
    if (!currentOrder?.communicationDeadlineAt || currentOrder.status === 'cancelled' || currentOrder.status === 'delivered') {
      setSecondsLeft(null);
      return;
    }
    const update = () => {
      const diff = Math.max(0, Math.ceil((currentOrder.communicationDeadlineAt! - Date.now()) / 1000));
      setSecondsLeft(diff);
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [currentOrder?.communicationDeadlineAt, currentOrder?.status]);

  // Stream passenger's live device GPS to driver when enabled
  useEffect(() => {
    if (!paxGpsActive || !currentOrder || typeof navigator === 'undefined' || !navigator.geolocation) {
      return;
    }
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        updatePassengerLocation(currentOrder.id, pos.coords.latitude, pos.coords.longitude);
      },
      () => {
        showToast('Device GPS unavailable; using pickup suburb coordinates.', 'warning');
        setPaxGpsActive(false);
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, [paxGpsActive, currentOrder?.id]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    const found = orders.find(
      o => o.trackingNumber.toLowerCase() === searchInput.trim().toLowerCase() ||
           o.id.toLowerCase() === searchInput.trim().toLowerCase()
    );
    if (found) {
      setSelectedTrackingId(found.trackingNumber);
    } else {
      showToast('Tracking ID not found. Showing latest active order.', 'warning');
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast('Live tracking link copied!', 'success');
    }
  };

  const handleRatingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentOrder) {
      submitOrderRating(currentOrder.id, ratingVal, reviewText);
      setShowRatingModal(false);
    }
  };

  const statuses = [
    { key: 'assigned', label: 'Rider Assigned' },
    { key: 'collected', label: 'Collected' },
    { key: 'in_transit', label: 'In Transit' },
    { key: 'delivered', label: 'Delivered' }
  ];

  const getStatusIndex = (st: string) => {
    if (st === 'assigned' || st === 'pending') return 0;
    if (st === 'rider_en_route_pickup' || st === 'collected') return 1;
    if (st === 'in_transit') return 2;
    if (st === 'delivered') return 3;
    return 0;
  };

  const currentStatusIdx = currentOrder ? getStatusIndex(currentOrder.status) : 0;

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-10 space-y-6">
      <LocationConsentBar />
      
      {/* Search Header Bar */}
      <div className="card-kelp p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <form onSubmit={handleSearch} className="flex-1 max-w-md flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#bbc7c6] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Track by ID (e.g. SM-8841-BFN)..."
              className="w-full pl-10 pr-4 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs font-mono text-[#ffffff] focus:outline-none focus:border-[#cbfffc]"
            />
          </div>
          <button
            type="submit"
            className="btn-aurora py-2.5 px-5 text-xs"
          >
            Track
          </button>
        </form>

        <div className="flex items-center gap-2 overflow-x-auto text-xs">
          <span className="text-[#bbc7c6] font-matter text-[10px] uppercase tracking-[0.12em]">Active Trips:</span>
          {orders.slice(0, 3).map((o) => (
            <button
              key={o.id}
              onClick={() => {
                setSelectedTrackingId(o.trackingNumber);
                setSearchInput(o.trackingNumber);
              }}
              className={`px-3 py-1 rounded-[6px] text-xs font-mono transition-colors ${
                currentOrder?.id === o.id
                  ? 'bg-[#012624] text-[#cbfffc] border border-[#00827c]'
                  : 'bg-[#011d1c] text-[#bbc7c6] hover:text-[#ffffff]'
              }`}
            >
              {o.id}
            </button>
          ))}
        </div>
      </div>

      {currentOrder && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Progress & Rider Telemetry */}
          <div className="lg:col-span-5 space-y-6">
            
            <div className="card-kelp space-y-6">
              
              <div className="flex items-center justify-between border-b border-[#707777]/30 pb-4">
                <div>
                  <div className="eyebrow-label text-[#edfffe]">TRACKING IDENTIFIER</div>
                  <div className="font-mono font-medium text-[#ffffff] text-lg mt-0.5">
                    {currentOrder.trackingNumber}
                  </div>
                </div>
                <button
                  onClick={handleShare}
                  className="p-2 text-[#bbc7c6] hover:text-[#ffffff] hover:bg-[#012624] rounded-[6px] transition-colors"
                  title="Share Tracking Link"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>

              {/* Big Status Counter Box */}
              <div className="bg-[#011d1c] p-6 rounded-[12px] border border-[#707777]/30 flex items-center justify-between">
                <div>
                  <div className="eyebrow-label text-[#edfffe] mb-1">
                    {currentOrder.status === 'delivered' ? 'DELIVERY STATUS' : 'TARGET ETA'}
                  </div>
                  <div className="text-4xl font-matter font-medium text-[#fde9ff] tracking-[-0.04em]">
                    {currentOrder.status === 'delivered' 
                      ? 'Delivered' 
                      : `~${roadStats?.etaMins ?? currentOrder.etaMinutes} mins`}
                  </div>
                  {roadStats && currentOrder.status !== 'delivered' && (
                    <div className="text-[11px] font-mono text-[#cbfffc] mt-1">
                      {roadStats.roadDistanceKm} km road • {roadStats.speedKmh} km/h driver speed
                    </div>
                  )}
                </div>

                <span className="px-3 py-1 rounded-[6px] text-[10px] font-matter uppercase tracking-[0.12em] bg-[#012624] border border-[#00827c] text-[#cbfffc]">
                  {currentOrder.status.replace(/_/g, ' ')}
                </span>
              </div>

              {/* Progress Steps */}
              <div className="space-y-4 pt-2">
                <div className="relative flex justify-between">
                  <div className="absolute top-3 left-0 w-full h-[1px] bg-[#707777]/30 -z-0"></div>

                  {statuses.map((st, idx) => (
                    <div key={st.key} className="flex flex-col items-center z-10">
                      <div
                        className={`w-6 h-6 rounded-[4px] flex items-center justify-center text-[10px] font-mono transition-colors ${
                          idx <= currentStatusIdx
                            ? 'bg-[#00827c] text-[#ffffff]'
                            : 'bg-[#011d1c] text-[#707777] border border-[#707777]/30'
                        }`}
                      >
                        {idx <= currentStatusIdx ? '✓' : idx + 1}
                      </div>
                      <span className="text-[10px] font-matter uppercase tracking-[0.08em] text-[#bbc7c6] mt-1.5 text-center max-w-[60px]">
                        {st.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Assigned Rider */}
              {currentOrder.assignedDriverName && (
                <div className="p-4 rounded-[12px] bg-[#012624] border border-[#707777]/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="eyebrow-label text-[#edfffe]">ASSIGNED RIDER</div>
                    <button
                      type="button"
                      onClick={() => setShowFlagModal(true)}
                      className="inline-flex items-center gap-1 text-[10px] font-mono text-rose-300 hover:text-rose-200"
                    >
                      <Flag className="w-3 h-3" />
                      <span>Flag Activity</span>
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {assignedDriver?.avatar && (
                        <img
                          src={assignedDriver.avatar}
                          alt={currentOrder.assignedDriverName}
                          className="w-12 h-12 rounded-[8px] object-cover border border-[#cbfffc]/60 flex-shrink-0"
                        />
                      )}
                      <div className="space-y-1">
                        <div className="font-matter font-medium text-sm text-[#ffffff] flex flex-wrap items-center gap-2">
                          <span>{currentOrder.assignedDriverName}</span>
                          <StarRatingBadge rating={assignedDriver?.rating ?? 4.9} />
                        </div>
                        <div className="text-[10px] text-[#bbc7c6] font-mono">
                          {assignedDriver?.carModel || 'SwiftMoto Comfort Taxi'} •{' '}
                          {(assignedDriver?.carComfortTier || 'standard').replace('_', ' ').toUpperCase()}
                        </div>
                        <div className="text-[10px] text-[#cbfffc] font-mono">
                          {currentOrder.riderBikeReg} • {maskPhoneNumber(currentOrder.assignedDriverPhone)}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => startEncryptedCall({ order: currentOrder, callerRole: 'client' })}
                        title="Encrypted Online Call"
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] bg-[#00827c] hover:bg-[#009b94] text-[#ffffff] text-xs font-matter transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Call</span>
                        <ShieldCheck className="w-3.5 h-3.5 text-[#cbfffc]" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          showToast(
                            `Rider ${currentOrder.assignedDriverName} notified for ${currentOrder.trackingNumber}.`,
                            'info',
                            { title: 'SwiftMoto' }
                          )
                        }
                        title="Send SwiftMoto Alert"
                        className="p-2.5 rounded-[6px] bg-[#011d1c] border border-[#707777]/40 text-[#cbfffc] hover:border-[#cbfffc] transition-colors"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* In-App Driver Payment Gate */}
              {currentOrder.status !== 'cancelled' && !currentOrder.paidToDriverAccount && (
                <div className="p-4 rounded-[10px] bg-[#011d1c] border border-[#00827c] space-y-2.5">
                  <div className="text-xs font-matter font-medium text-[#cbfffc]">
                    Satisfied with {currentOrder.assignedDriverName}&apos;s Profile?
                  </div>
                  <p className="text-[11px] font-matter text-[#bbc7c6]">
                    Pay R{currentOrder.totalZar} into the driver&apos;s in-app account so they can begin pickup.
                  </p>
                  <button
                    type="button"
                    onClick={() => payDriverInApp(currentOrder.id)}
                    className="w-full btn-aurora !py-2.5 text-xs"
                  >
                    Approve Driver &amp; Pay R{currentOrder.totalZar} In-App
                  </button>
                </div>
              )}

              {/* Communication Timeout Warning */}
              {secondsLeft !== null && currentOrder.status !== 'cancelled' && (
                <div className="p-3.5 rounded-[10px] bg-rose-950/40 border border-rose-700/70 space-y-1">
                  <div className="text-xs font-mono font-medium text-[#fde9ff]">
                    Reply to Driver Within {Math.floor(secondsLeft / 60)}:{(secondsLeft % 60).toString().padStart(2, '0')}
                  </div>
                  <p className="text-[11px] font-matter text-[#bbc7c6]">
                    If you do not reply to your driver&apos;s message before the timer expires, this ride will auto-cancel.
                  </p>
                </div>
              )}

              {currentOrder.status === 'cancelled' && currentOrder.cancellationReason && (
                <div className="p-3.5 rounded-[10px] bg-rose-950/50 border border-rose-700 text-xs font-matter text-[#fde9ff]">
                  {currentOrder.cancellationReason}
                </div>
              )}

              {/* Driver Safety Reviews Stream */}
              {assignedDriver && (
                <SafetyReviewStream
                  title={`${assignedDriver.name} Safety Review Stream`}
                  reviews={assignedDriver.reviews}
                  canPost={true}
                  onPostReview={(rating, comment) =>
                    addProfileReview('driver', assignedDriver.id, {
                      reviewerName: passengerProfile.name,
                      reviewerRole: 'passenger',
                      rating,
                      comment,
                      trackingNumber: currentOrder.trackingNumber,
                    })
                  }
                />
              )}

              {/* Pickup OTP & Passenger Count */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-[8px] bg-[#011d1c] border border-[#707777]/30 flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-[#cbfffc] flex-shrink-0" />
                  <div>
                    <div className="text-[9px] font-matter uppercase tracking-[0.12em] text-[#bbc7c6]">
                      RESEND OTP
                    </div>
                    <div className="text-sm font-mono font-medium text-[#cbfffc]">
                      {currentOrder.pickupOtp || '4821'} {currentOrder.otpVerified ? '✓' : ''}
                    </div>
                  </div>
                </div>
                <div className="p-3 rounded-[8px] bg-[#011d1c] border border-[#707777]/30 flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#fde9ff] flex-shrink-0" />
                  <div>
                    <div className="text-[9px] font-matter uppercase tracking-[0.12em] text-[#bbc7c6]">
                      PASSENGERS
                    </div>
                    <div className="text-sm font-mono font-medium text-[#ffffff]">
                      {currentOrder.passengerCount ?? 0} Disclosed
                    </div>
                  </div>
                </div>
              </div>

              {/* Fare Adjustment Request from Driver */}
              {currentOrder.fareAdjustmentRequest && currentOrder.fareAdjustmentRequest.status === 'pending' && (
                <div className="p-4 rounded-[10px] bg-[#011d1c] border border-[#fde9ff]/60 space-y-3 swift-fade-scale">
                  <div className="text-xs font-matter font-medium text-[#fde9ff]">
                    Driver Requested +R{currentOrder.fareAdjustmentRequest.additionalZar} Fare Adjustment
                  </div>
                  <p className="text-xs font-matter text-[#bbc7c6]">
                    Reason: {currentOrder.fareAdjustmentRequest.reason}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => respondToFareAdjustment(currentOrder.id, false)}
                      className="btn-kelp py-2 text-xs justify-center"
                    >
                      Decline
                    </button>
                    <button
                      type="button"
                      onClick={() => respondToFareAdjustment(currentOrder.id, true)}
                      className="btn-aurora py-2 text-xs justify-center"
                    >
                      Approve +R{currentOrder.fareAdjustmentRequest.additionalZar}
                    </button>
                  </div>
                </div>
              )}

              {/* In-App Driver Payment Gate */}
              {currentOrder.status !== 'cancelled' && !currentOrder.paidToDriverAccount && (
                <div className="p-4 rounded-[10px] bg-[#011d1c] border border-[#00827c] space-y-2.5">
                  <div className="text-xs font-matter font-medium text-[#cbfffc]">
                    Satisfied with {currentOrder.assignedDriverName}&apos;s Profile?
                  </div>
                  <p className="text-[11px] font-matter text-[#bbc7c6]">
                    Pay R{currentOrder.totalZar} into the driver&apos;s in-app account so they can begin pickup.
                  </p>
                  <button
                    type="button"
                    onClick={() => payDriverInApp(currentOrder.id)}
                    className="w-full btn-aurora !py-2.5 text-xs"
                  >
                    Approve Driver &amp; Pay R{currentOrder.totalZar} In-App
                  </button>
                </div>
              )}

              {/* Communication Timeout Warning */}
              {secondsLeft !== null && currentOrder.status !== 'cancelled' && (
                <div className="p-3.5 rounded-[10px] bg-rose-950/40 border border-rose-700/70 space-y-1">
                  <div className="text-xs font-mono font-medium text-[#fde9ff]">
                    Reply to Driver Within {Math.floor(secondsLeft / 60)}:{(secondsLeft % 60).toString().padStart(2, '0')}
                  </div>
                  <p className="text-[11px] font-matter text-[#bbc7c6]">
                    If you do not reply to your driver&apos;s message before the timer expires, this ride will auto-cancel.
                  </p>
                </div>
              )}

              {currentOrder.status === 'cancelled' && currentOrder.cancellationReason && (
                <div className="p-3.5 rounded-[10px] bg-rose-950/50 border border-rose-700 text-xs font-matter text-[#fde9ff]">
                  {currentOrder.cancellationReason}
                </div>
              )}

              {/* Driver Messages & Automated Greeting Thread */}
              <div className="p-4 rounded-[10px] bg-[#011d1c] border border-[#707777]/30 space-y-3">
                <div className="eyebrow-label text-[#edfffe]">DRIVER MESSAGES (RESEND + APP)</div>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {(currentOrder.messages || []).length === 0 ? (
                    <div className="text-xs font-matter text-[#bbc7c6]">
                      Automated arrival greeting will appear here once your driver confirms.
                    </div>
                  ) : (
                    (currentOrder.messages || []).map((msg) => (
                      <div
                        key={msg.id}
                        className="p-2.5 rounded-[8px] bg-[#012624] border border-[#00827c]/50 text-xs font-matter space-y-1"
                      >
                        <div className="flex justify-between text-[10px] font-mono text-[#cbfffc]">
                          <span>{msg.senderName}</span>
                          <span>{msg.sentAt}</span>
                        </div>
                        <p className="text-[#ffffff]">{msg.text}</p>
                      </div>
                    ))
                  )}
                </div>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!passengerReply.trim()) return;
                    await sendOrderMessage(currentOrder.id, currentOrder.customerName, 'passenger', passengerReply);
                    setPassengerReply('');
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={passengerReply}
                    onChange={(e) => setPassengerReply(e.target.value)}
                    placeholder="Reply to driver..."
                    className="flex-1 px-3 py-2 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff] focus:outline-none focus:border-[#cbfffc]"
                  />
                  <button type="submit" className="btn-kelp py-2 px-3 text-xs border border-[#00827c]">
                    <Send className="w-3.5 h-3.5 text-[#cbfffc]" />
                  </button>
                </form>
              </div>

              {/* Live GPS for Both Driver & Passenger */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {currentOrder.currentLocation && (
                  <div className="p-3.5 rounded-[10px] bg-[#011d1c] border border-[#00827c]/60 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#cbfffc] animate-pulse" />
                      <div>
                        <div className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#cbfffc]">
                          DRIVER LIVE GPS
                        </div>
                        <div className="text-xs font-mono text-[#ffffff]">
                          {currentOrder.currentLocation.lat.toFixed(5)}, {currentOrder.currentLocation.lng.toFixed(5)}
                        </div>
                      </div>
                    </div>
                    <Navigation className="w-3.5 h-3.5 text-[#cbfffc]" />
                  </div>
                )}

                <div className="p-3.5 rounded-[10px] bg-[#011d1c] border border-[#fde9ff]/40 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#fde9ff] animate-pulse" />
                    <div>
                      <div className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#fde9ff]">
                        PASSENGER LIVE GPS
                      </div>
                      <div className="text-xs font-mono text-[#ffffff]">
                        {currentOrder.passengerLocation
                          ? `${currentOrder.passengerLocation.lat.toFixed(5)}, ${currentOrder.passengerLocation.lng.toFixed(5)}`
                          : 'Pickup Suburb Active'}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = !paxGpsActive;
                      setPaxGpsActive(next);
                      showToast(
                        next ? 'Sharing your live GPS with your driver.' : 'Passenger live GPS paused.',
                        next ? 'success' : 'info'
                      );
                    }}
                    className={`px-2 py-1 rounded-[4px] text-[9px] font-mono uppercase border ${
                      paxGpsActive
                        ? 'bg-[#003734] border-[#fde9ff] text-[#fde9ff]'
                        : 'bg-[#012624] border-[#707777]/40 text-[#bbc7c6]'
                    }`}
                    title="Share Your Device GPS"
                  >
                    <LocateFixed className="w-3 h-3 inline mr-1" />
                    {paxGpsActive ? 'LIVE' : 'Share'}
                  </button>
                </div>
              </div>

              {/* Proof of Delivery / Review */}
              {currentOrder.status === 'delivered' && (
                <div className="p-4 rounded-[12px] bg-[#011d1c] border border-[#00827c] space-y-3">
                  <div className="text-xs font-matter uppercase tracking-[0.12em] text-[#cbfffc] font-medium">
                    ✓ PROOF OF DELIVERY CONFIRMED
                  </div>
                  {currentOrder.proofOfDelivery && (
                    <div className="text-xs font-matter text-[#bbc7c6]">
                      Signed by: <strong className="text-[#ffffff]">{currentOrder.proofOfDelivery.recipientName}</strong> at {currentOrder.proofOfDelivery.timestamp}
                    </div>
                  )}

                  {!currentOrder.customerRating ? (
                    <button
                      onClick={() => setShowRatingModal(true)}
                      className="w-full btn-aurora py-2 text-xs"
                    >
                      ★ Rate Delivery Experience
                    </button>
                  ) : (
                    <div className="text-xs font-matter text-[#fde9ff]">
                      Rated: {'★'.repeat(currentOrder.customerRating)}
                    </div>
                  )}
                </div>
              )}

            </div>

            {/* Route Details */}
            <div className="card-deep space-y-3 text-xs font-matter">
              <div className="eyebrow-label text-[#edfffe]">COORDINATES</div>
              <div className="space-y-2">
                <div>
                  <span className="text-[#bbc7c6]">Pickup:</span>
                  <div className="text-[#ffffff] font-medium">{currentOrder.pickupSuburb} ({currentOrder.pickupAddress})</div>
                </div>
                <div>
                  <span className="text-[#bbc7c6]">Drop-off:</span>
                  <div className="text-[#ffffff] font-medium">{currentOrder.deliverySuburb} ({currentOrder.deliveryAddress})</div>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Live Map */}
          <div className="lg:col-span-7 card-deep p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="eyebrow-label text-[#edfffe]">GEOSPATIAL RADAR</div>
              <span className="text-[10px] font-mono text-[#cbfffc]">BLOEMFONTEIN CORRIDOR</span>
            </div>
            <BloemfonteinMap
              height="540px"
              activeOrder={currentOrder}
              userLocation={userLocation}
              roadRouteCoords={roadStats?.coords}
            />
          </div>

        </div>
      )}

      {/* Review Dialog */}
      {showRatingModal && (
        <div className="fixed inset-0 bg-[#011d1c]/90 backdrop-blur-md z-[1200] flex items-center justify-center p-4">
          <div className="swift-slide-up card-kelp max-w-md w-full p-8 space-y-4">
            <h3 className="font-matter font-medium text-lg text-[#ffffff] text-center">
              Rate Rider & Delivery
            </h3>

            <div className="flex justify-center gap-2 py-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRatingVal(star)}
                  className="text-2xl"
                >
                  <Star className={`w-7 h-7 ${star <= ratingVal ? 'text-[#fde9ff] fill-[#fde9ff]' : 'text-[#707777]'}`} />
                </button>
              ))}
            </div>

            <textarea
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Leave feedback on rider speed, parcel care, or communication..."
              className="w-full p-3 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff] focus:outline-none focus:border-[#cbfffc]"
              rows={3}
            />

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowRatingModal(false)}
                className="flex-1 btn-kelp"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRatingSubmit}
                className="flex-1 btn-aurora"
              >
                Submit Review
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Flag Driver Activity Dialog */}
      {showFlagModal && currentOrder?.assignedDriverId && (
        <div className="fixed inset-0 bg-[#011d1c]/90 backdrop-blur-md z-[1200] flex items-end sm:items-center justify-center p-4">
          <div className="swift-slide-up card-kelp border border-rose-700 max-w-md w-full p-6 space-y-4">
            <h3 className="font-matter font-medium text-lg text-[#ffffff]">
              Flag Driver Activity
            </h3>
            <p className="text-xs font-matter text-[#bbc7c6]">
              Flagging {currentOrder.assignedDriverName} immediately suspends their account pending safety review.
            </p>
            <textarea
              value={flagReason}
              onChange={(e) => setFlagReason(e.target.value)}
              rows={3}
              className="w-full p-3 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
            />
            <div className="flex gap-2">
              <button type="button" onClick={() => setShowFlagModal(false)} className="flex-1 btn-kelp">
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  flagAsScammerPermanent({
                    targetRole: 'driver',
                    targetId: currentOrder.assignedDriverId!,
                    saIdHash: assignedDriver?.saIdHash,
                    maskedSaId: assignedDriver?.maskedSaId,
                    fullName: currentOrder.assignedDriverName || 'Driver',
                    phone: currentOrder.assignedDriverPhone,
                    reason: flagReason,
                  });
                  setShowFlagModal(false);
                }}
                className="flex-1 py-2.5 px-4 rounded-[6px] bg-rose-800 hover:bg-rose-700 text-[#ffffff] text-xs font-matter uppercase tracking-[0.1em]"
              >
                Ban Scammer SA ID
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
