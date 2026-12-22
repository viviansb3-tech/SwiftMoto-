import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { BLOEM_SUBURBS, calculateTaxiFare } from '../data/bloemfonteinData';
import { CarComfortTier, Gender } from '../types';
import { StarRatingBadge } from '../components/common/StarRatingBadge';
import confetti from 'canvas-confetti';
import { ArrowUpRight, ArrowLeft, ShieldCheck, Sparkles, CheckCircle2, Users } from 'lucide-react';

export const OrderWizardPage: React.FC = () => {
  const { passengerProfile, drivers, createOrder, setCurrentTab, setSelectedTrackingId } = useApp();

  const [step, setStep] = useState<number>(1);
  const [createdTracking, setCreatedTracking] = useState<string | null>(null);

  const [pickupSuburb, setPickupSuburb] = useState('Westdene');
  const [pickupAddress, setPickupAddress] = useState('Mimosa Mall, 131 Kellner St');
  const [deliverySuburb, setDeliverySuburb] = useState('Dan Pienaar');
  const [deliveryAddress, setDeliveryAddress] = useState('24 Paul Roux Ave');

  const [passengerCount, setPassengerCount] = useState<number>(1);
  const [passengerGender, setPassengerGender] = useState<Gender>(passengerProfile.gender || 'female');
  const [hasMaleCompanion, setHasMaleCompanion] = useState<boolean>(false);
  const [comfortTier, setComfortTier] = useState<CarComfortTier>('comfort');
  const [selectedDriverId, setSelectedDriverId] = useState<string>('');
  const [payNowToDriver, setPayNowToDriver] = useState<boolean>(true);

  const quote = calculateTaxiFare(pickupSuburb, deliverySuburb, comfortTier, passengerCount);

  const eligibleDrivers = drivers.filter((d) => {
    if (d.accountStatus === 'suspended_under_review') return false;
    if (d.womenOnlyMode && passengerGender !== 'female') return false;
    return true;
  });

  const activeSelectedDriver =
    eligibleDrivers.find((d) => d.id === selectedDriverId) ||
    eligibleDrivers.find((d) => (d.carComfortTier || 'standard') === comfortTier) ||
    eligibleDrivers[0];

  const handleBookTaxi = (e: React.FormEvent) => {
    e.preventDefault();
    const order = createOrder({
      customerName: passengerProfile.name,
      customerPhone: passengerProfile.phone,
      customerEmail: passengerProfile.email,
      pickupAddress,
      pickupSuburb,
      pickupContact: passengerProfile.name,
      deliveryAddress,
      deliverySuburb,
      recipientName: passengerProfile.name,
      recipientPhone: passengerProfile.phone,
      packageCategory: `${comfortTier.replace('_', ' ')} Taxi`,
      packageSize: 'small',
      packageDescription: `${passengerCount} Passenger(s) • ${comfortTier.replace('_', ' ')} comfort`,
      declaredValueZar: 0,
      serviceType: 'standard',
      isScheduled: false,
      paymentMethod: 'card',
      passengerCount,
      passengerGender,
      hasMaleCompanion,
      comfortTierRequested: comfortTier,
      selectedDriverId: activeSelectedDriver?.id,
      payNowToDriver,
    });

    setCreatedTracking(order.trackingNumber);
    setSelectedTrackingId(order.trackingNumber);
    setStep(4);

    try {
      confetti({ particleCount: 70, spread: 65, origin: { y: 0.6 } });
    } catch {
      // ignore
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 sm:px-10 py-10 space-y-8">
      <div className="space-y-2">
        <div className="eyebrow-label text-[#edfffe]">SWIFTMOTO TAXI DISPATCH</div>
        <h1 className="text-3xl sm:text-5xl font-matter font-medium text-[#ffffff] tracking-[-0.04em]">
          Book a Taxi Ride
        </h1>
        <p className="text-sm font-matter text-[#bbc7c6]">
          Choose your car comfort tier, review your driver&apos;s profile, and pay directly into the driver&apos;s in-app account.
        </p>
      </div>

      {/* Step Indicator */}
      {step < 4 && (
        <div className="grid grid-cols-3 gap-2">
          {[
            { num: 1, label: '1. Route' },
            { num: 2, label: '2. Comfort & Pax' },
            { num: 3, label: '3. Driver & Pay' },
          ].map((s) => (
            <div
              key={s.num}
              className={`p-3 rounded-[8px] border text-xs font-mono text-center ${
                step === s.num
                  ? 'bg-[#003734] border-[#cbfffc] text-[#cbfffc]'
                  : step > s.num
                    ? 'bg-[#012624] border-[#00827c] text-[#ffffff]'
                    : 'bg-[#011d1c] border-[#707777]/30 text-[#bbc7c6]'
              }`}
            >
              {s.label}
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleBookTaxi} className="card-kelp border border-[#00827c] space-y-6">
        {step === 1 && (
          <div className="space-y-5 swift-fade-scale">
            <h2 className="text-xl font-matter font-medium text-[#ffffff]">Pickup &amp; Destination</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Pickup Suburb</label>
                <select
                  value={pickupSuburb}
                  onChange={(e) => setPickupSuburb(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                >
                  {BLOEM_SUBURBS.map((s) => (
                    <option key={s.id} value={s.name}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Pickup Street / Landmark</label>
                <input
                  type="text"
                  required
                  value={pickupAddress}
                  onChange={(e) => setPickupAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                />
              </div>
              <div>
                <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Destination Suburb</label>
                <select
                  value={deliverySuburb}
                  onChange={(e) => setDeliverySuburb(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                >
                  {BLOEM_SUBURBS.map((s) => (
                    <option key={s.id} value={s.name}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Destination Street</label>
                <input
                  type="text"
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button type="button" onClick={() => setStep(2)} className="btn-aurora">
                <span>Choose Comfort &amp; Passengers</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 swift-fade-scale">
            <h2 className="text-xl font-matter font-medium text-[#ffffff]">Passengers &amp; Car Comfort Pricing</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-[#011d1c] p-4 rounded-[8px] border border-[#707777]/30 space-y-2">
                <label className="flex items-center gap-1.5 text-xs font-matter text-[#edfffe] uppercase tracking-[0.1em]">
                  <Users className="w-3.5 h-3.5 text-[#cbfffc]" />
                  <span>Number of Passengers</span>
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[1, 2, 3, 4].map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setPassengerCount(cnt)}
                      className={`py-2 rounded-[6px] text-xs font-mono border ${
                        passengerCount === cnt
                          ? 'bg-[#003734] border-[#cbfffc] text-[#cbfffc]'
                          : 'bg-[#012624] border-[#707777]/40 text-[#bbc7c6]'
                      }`}
                    >
                      {cnt} Pax
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-[#011d1c] p-4 rounded-[8px] border border-[#707777]/30 space-y-2">
                <label className="block text-xs font-matter text-[#edfffe] uppercase tracking-[0.1em]">
                  Passenger Gender
                </label>
                <select
                  value={passengerGender}
                  onChange={(e) => setPassengerGender(e.target.value as Gender)}
                  className="w-full px-3 py-2 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                >
                  <option value="female">Female (Eligible for Women-Only Drivers)</option>
                  <option value="male">Male</option>
                  <option value="other">Other</option>
                </select>
                {passengerGender === 'female' && passengerCount > 1 && (
                  <label className="flex items-center gap-2 text-[11px] font-matter text-[#bbc7c6] pt-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasMaleCompanion}
                      onChange={(e) => setHasMaleCompanion(e.target.checked)}
                      className="accent-[#00827c]"
                    />
                    <span>Accompanied by a male passenger</span>
                  </label>
                )}
              </div>
            </div>

            {/* Comfort Tier Selector */}
            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-xs font-matter text-[#edfffe] uppercase tracking-[0.1em]">
                <Sparkles className="w-3.5 h-3.5 text-[#fde9ff]" />
                <span>Car Comfort Tier (Top-Rated Comfort Costs More)</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(['standard', 'comfort', 'top_rated'] as CarComfortTier[]).map((tier) => {
                  const tierQuote = calculateTaxiFare(pickupSuburb, deliverySuburb, tier, passengerCount);
                  const labels: Record<CarComfortTier, { name: string; desc: string }> = {
                    standard: { name: 'Standard', desc: 'Clean everyday sedan • 1.0x' },
                    comfort: { name: 'Comfort AC', desc: 'Spacious AC cabin • 1.35x' },
                    top_rated: { name: 'Top-Rated Exec', desc: 'Luxury top-rated comfort • 1.75x' },
                  };
                  return (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => setComfortTier(tier)}
                      className={`p-4 rounded-[10px] border text-left space-y-1 transition-colors ${
                        comfortTier === tier
                          ? 'bg-[#012624] border-[#cbfffc]'
                          : 'bg-[#011d1c] border-[#707777]/30'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-matter font-medium text-sm text-[#ffffff]">
                          {labels[tier].name}
                        </span>
                        <span className="font-mono text-sm text-[#fde9ff]">R{tierQuote.totalZar}</span>
                      </div>
                      <p className="text-[11px] font-matter text-[#bbc7c6]">{labels[tier].desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-between pt-2">
              <button type="button" onClick={() => setStep(1)} className="btn-kelp">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button type="button" onClick={() => setStep(3)} className="btn-aurora">
                <span>Inspect Driver Profiles</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 swift-fade-scale">
            <div>
              <h2 className="text-xl font-matter font-medium text-[#ffffff]">
                Approve Driver Profile &amp; Pay Driver In-App
              </h2>
              <p className="text-xs font-matter text-[#bbc7c6] mt-1">
                Review how your driver looks, their car comfort rating, and pay directly into their in-app account before pickup.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {eligibleDrivers.map((drv) => {
                const isSelected = activeSelectedDriver?.id === drv.id;
                return (
                  <button
                    key={drv.id}
                    type="button"
                    onClick={() => setSelectedDriverId(drv.id)}
                    className={`p-4 rounded-[10px] border text-left flex items-center gap-3.5 transition-colors ${
                      isSelected
                        ? 'bg-[#012624] border-[#cbfffc]'
                        : 'bg-[#011d1c] border-[#707777]/30'
                    }`}
                  >
                    <img
                      src={drv.avatar}
                      alt={drv.name}
                      className="w-14 h-14 rounded-[8px] object-cover border border-[#00827c] flex-shrink-0"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-matter font-medium text-sm text-[#ffffff] truncate">
                          {drv.name}
                        </span>
                        {drv.womenOnlyMode && (
                          <span className="px-1.5 py-0.5 rounded-[4px] bg-[#003734] border border-[#cbfffc]/50 text-[9px] font-mono text-[#cbfffc]">
                            WOMEN-ONLY
                          </span>
                        )}
                      </div>
                      <StarRatingBadge rating={drv.rating} />
                      <div className="text-[11px] font-mono text-[#bbc7c6] truncate">
                        {drv.carModel || drv.bikeModel} • Comfort {drv.comfortRating ?? 4.7}★
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <label className="flex items-center justify-between p-4 rounded-[8px] bg-[#011d1c] border border-[#00827c] cursor-pointer">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 text-xs font-matter font-medium text-[#cbfffc]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Pay R{quote.totalZar} Directly to Driver&apos;s In-App Account Now</span>
                </div>
                <p className="text-[11px] font-matter text-[#bbc7c6]">
                  Wallet Balance: R{passengerProfile.walletBalanceZar} • Driver starts pickup immediately after payment.
                </p>
              </div>
              <input
                type="checkbox"
                checked={payNowToDriver}
                onChange={(e) => setPayNowToDriver(e.target.checked)}
                className="w-4 h-4 accent-[#00827c]"
              />
            </label>

            <div className="flex justify-between pt-2">
              <button type="button" onClick={() => setStep(2)} className="btn-kelp">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button type="submit" className="btn-aurora">
                <span>
                  {payNowToDriver
                    ? `Approve Driver & Pay R${quote.totalZar}`
                    : `Request Ride (R${quote.totalZar})`}
                </span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 4 && createdTracking && (
          <div className="text-center py-8 space-y-5 swift-fade-scale">
            <CheckCircle2 className="w-12 h-12 text-[#cbfffc] mx-auto" />
            <h2 className="text-2xl font-matter font-medium text-[#ffffff]">
              Taxi Ride Confirmed ({createdTracking})
            </h2>
            <p className="text-xs font-matter text-[#bbc7c6] max-w-md mx-auto">
              Your OTP has been sent via Resend email. Remember to reply to your driver&apos;s message within 2 minutes so your ride stays active.
            </p>
            <button
              type="button"
              onClick={() => setCurrentTab('tracking')}
              className="btn-aurora mx-auto"
            >
              <span>Open Live Ride Tracker</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </form>
    </div>
  );
};
