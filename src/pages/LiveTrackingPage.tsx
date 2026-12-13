import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { BloemfonteinMap } from '../components/common/BloemfonteinMap';
import { 
  Search, 
  Phone, 
  MessageSquare, 
  CheckCircle2, 
  Share2,
  ArrowUpRight,
  Star
} from 'lucide-react';

export const LiveTrackingPage: React.FC = () => {
  const { orders, selectedTrackingId, setSelectedTrackingId, submitOrderRating, showToast } = useApp();
  const [searchInput, setSearchInput] = useState(selectedTrackingId || '');
  const [ratingVal, setRatingVal] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [showRatingModal, setShowRatingModal] = useState(false);

  const currentOrder = orders.find(
    o => o.trackingNumber.toLowerCase() === (selectedTrackingId || '').toLowerCase() ||
         o.id.toLowerCase() === (selectedTrackingId || '').toLowerCase()
  ) || orders[0];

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
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-10 space-y-8">
      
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
                      : `~${currentOrder.etaMinutes} mins`}
                  </div>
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
                <div className="p-4 rounded-[12px] bg-[#012624] border border-[#707777]/30 space-y-2">
                  <div className="eyebrow-label text-[#edfffe]">ASSIGNED RIDER</div>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-matter font-medium text-sm text-[#ffffff]">
                        {currentOrder.assignedDriverName} <span className="text-[#fde9ff] text-xs font-normal">★ 4.9</span>
                      </div>
                      <div className="text-[10px] text-[#bbc7c6] font-mono mt-0.5">
                        {currentOrder.riderBikeReg} • Honda Ace 125
                      </div>
                    </div>

                    <div className="flex gap-1.5">
                      <a
                        href={`tel:${currentOrder.assignedDriverPhone}`}
                        className="p-2.5 rounded-[6px] bg-[#011d1c] border border-[#707777]/40 text-[#ffffff] hover:border-[#cbfffc]"
                      >
                        <Phone className="w-3.5 h-3.5" />
                      </a>
                      <a
                        href={`https://wa.me/27824591102`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2.5 rounded-[6px] bg-[#00827c] text-[#ffffff]"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              )}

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
            <BloemfonteinMap height="540px" activeOrder={currentOrder} />
          </div>

        </div>
      )}

      {/* Review Dialog */}
      {showRatingModal && (
        <div className="fixed inset-0 bg-[#011d1c]/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="card-kelp max-w-md w-full p-8 space-y-4">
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

    </div>
  );
};
