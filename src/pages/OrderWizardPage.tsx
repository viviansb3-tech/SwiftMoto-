import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { BLOEM_SUBURBS, calculateDeliveryQuote } from '../data/bloemfonteinData';
import { 
  PackageSize, 
  DeliveryServiceType, 
  PaymentMethod 
} from '../types';
import confetti from 'canvas-confetti';
import { 
  ArrowUpRight, 
  ArrowLeft, 
  CheckCircle2
} from 'lucide-react';

export const OrderWizardPage: React.FC = () => {
  const { createOrder, setCurrentTab, setSelectedTrackingId } = useApp();

  const [step, setStep] = useState<number>(1);
  const [createdOrderId, setCreatedOrderId] = useState<string | null>(null);

  // Form State
  const [customerName, setCustomerName] = useState('Lerato Khumalo');
  const [customerPhone, setCustomerPhone] = useState('+27 84 555 1920');
  const [customerEmail, setCustomerEmail] = useState('lerato.k@gmail.com');

  const [pickupAddress, setPickupAddress] = useState('Mimosa Mall, 131 Kellner St');
  const [pickupSuburb, setPickupSuburb] = useState('Westdene');
  const [pickupContact, setPickupContact] = useState('Dis-Chem Dispensary Counter');
  const [pickupNotes, setPickupNotes] = useState('');

  const [deliveryAddress, setDeliveryAddress] = useState('24 Paul Roux Ave');
  const [deliverySuburb, setDeliverySuburb] = useState('Universitas');
  const [recipientName, setRecipientName] = useState('Lerato Khumalo');
  const [recipientPhone, setRecipientPhone] = useState('+27 84 555 1920');
  const [deliveryNotes, setDeliveryNotes] = useState('Ring gate intercom');

  const [serviceType, setServiceType] = useState<DeliveryServiceType>('standard');
  const [packageCategory, setPackageCategory] = useState('Pharmacy & Health');
  const [packageSize, setPackageSize] = useState<PackageSize>('small');
  const [packageDescription, setPackageDescription] = useState('Sealed prescription medicine package');
  const [declaredValueZar, setDeclaredValueZar] = useState<number>(350);

  const [isScheduled, setIsScheduled] = useState<boolean>(false);
  const [scheduledTime, setScheduledTime] = useState<string>('Today at 17:30');

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');

  useEffect(() => {
    const draft = sessionStorage.getItem('swiftmoto_draft_quote');
    if (draft) {
      try {
        const parsed = JSON.parse(draft);
        if (parsed.pickup) setPickupSuburb(parsed.pickup);
        if (parsed.delivery) setDeliverySuburb(parsed.delivery);
        if (parsed.packageSize) setPackageSize(parsed.packageSize);
        if (parsed.isImmediate !== undefined) setIsScheduled(!parsed.isImmediate);
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const quote = calculateDeliveryQuote(pickupSuburb, deliverySuburb, packageSize, !isScheduled);

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();

    const order = createOrder({
      customerName,
      customerPhone,
      customerEmail,
      pickupAddress,
      pickupSuburb,
      pickupContact,
      pickupNotes,
      deliveryAddress,
      deliverySuburb,
      recipientName,
      recipientPhone,
      deliveryNotes,
      packageCategory,
      packageSize,
      packageDescription,
      declaredValueZar,
      serviceType,
      isScheduled,
      scheduledTime: isScheduled ? scheduledTime : undefined,
      paymentMethod
    });

    setCreatedOrderId(order.trackingNumber);
    setStep(5);

    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (e) {
      // ignore
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 sm:px-10 py-12 space-y-10">
      
      {/* Header */}
      <div className="space-y-2">
        <div className="eyebrow-label text-[#edfffe]">DISPATCH PROTOCOL</div>
        <h1 className="text-4xl sm:text-5xl font-matter font-medium text-[#ffffff] tracking-[-0.04em]">
          Book a SwiftMoto Dispatch
        </h1>
        <p className="text-sm font-matter text-[#bbc7c6]">
          Geospatial route calculation and verified motorcycle courier assignment across Bloemfontein.
        </p>
      </div>

      {/* Step Indicator */}
      {step < 5 && (
        <div className="flex items-center gap-2 border-b border-[#707777]/30 pb-4">
          {[
            { num: 1, label: 'ADDRESSES' },
            { num: 2, label: 'PACKAGE' },
            { num: 3, label: 'TIMING' },
            { num: 4, label: 'CONFIRM & PAY' }
          ].map((s) => (
            <button
              key={s.num}
              onClick={() => s.num < step && setStep(s.num)}
              className={`px-3 py-1.5 rounded-[6px] text-xs font-matter uppercase tracking-[0.12em] transition-colors ${
                step === s.num
                  ? 'bg-[#003734] text-[#cbfffc] font-medium border border-[#00827c]'
                  : step > s.num
                  ? 'text-[#edfffe] hover:bg-[#003734]/50'
                  : 'text-[#707777]'
              }`}
            >
              <span>{s.num}. {s.label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Form Container */}
      <div className="card-kelp">
        
        {/* STEP 1 */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="border-b border-[#707777]/30 pb-4">
              <h2 className="text-2xl font-matter font-medium text-[#ffffff] tracking-[-0.02em]">
                Collection & Drop-off Coordinates
              </h2>
            </div>

            <div className="bg-[#012624] p-5 rounded-[12px] border border-[#707777]/30 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-matter font-medium uppercase tracking-[0.08em] text-[#bbc7c6] mb-1.5">Sender Name</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#011d1c] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff] focus:outline-none focus:border-[#cbfffc]"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-matter font-medium uppercase tracking-[0.08em] text-[#bbc7c6] mb-1.5">Phone Number</label>
                <input
                  type="text"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#011d1c] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff] focus:outline-none focus:border-[#cbfffc]"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-matter font-medium uppercase tracking-[0.08em] text-[#bbc7c6] mb-1.5">Email for Receipt</label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#011d1c] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff] focus:outline-none focus:border-[#cbfffc]"
                  required
                />
              </div>
            </div>

            {/* Pickup */}
            <div className="bg-[#011d1c] p-5 rounded-[12px] border border-[#707777]/30 space-y-4">
              <div className="text-xs font-matter uppercase tracking-[0.12em] text-[#edfffe] font-medium">
                ● COLLECTION POINT (PICKUP)
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Pickup Suburb</label>
                  <select
                    value={pickupSuburb}
                    onChange={(e) => setPickupSuburb(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff] focus:outline-none focus:border-[#cbfffc]"
                  >
                    {BLOEM_SUBURBS.map((s) => (
                      <option key={`p-${s.id}`} value={s.name} className="bg-[#012624] text-[#ffffff]">{s.name} ({s.zone})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Street Address or Store</label>
                  <input
                    type="text"
                    value={pickupAddress}
                    onChange={(e) => setPickupAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff] focus:outline-none focus:border-[#cbfffc]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Contact at Pickup</label>
                  <input
                    type="text"
                    value={pickupContact}
                    onChange={(e) => setPickupContact(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Pickup Reference (Optional)</label>
                  <input
                    type="text"
                    value={pickupNotes}
                    onChange={(e) => setPickupNotes(e.target.value)}
                    placeholder="e.g. Order #8839"
                    className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                  />
                </div>
              </div>
            </div>

            {/* Dropoff */}
            <div className="bg-[#011d1c] p-5 rounded-[12px] border border-[#707777]/30 space-y-4">
              <div className="text-xs font-matter uppercase tracking-[0.12em] text-[#cbfffc] font-medium">
                ● DESTINATION POINT (DROP-OFF)
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Delivery Suburb</label>
                  <select
                    value={deliverySuburb}
                    onChange={(e) => setDeliverySuburb(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff] focus:outline-none focus:border-[#cbfffc]"
                  >
                    {BLOEM_SUBURBS.map((s) => (
                      <option key={`d-${s.id}`} value={s.name} className="bg-[#012624] text-[#ffffff]">{s.name} ({s.zone})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Street Address</label>
                  <input
                    type="text"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff] focus:outline-none focus:border-[#cbfffc]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Recipient Name</label>
                  <input
                    type="text"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Recipient Phone</label>
                  <input
                    type="text"
                    value={recipientPhone}
                    onChange={(e) => setRecipientPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Gate Code / Intercom Notes</label>
                <input
                  type="text"
                  value={deliveryNotes}
                  onChange={(e) => setDeliveryNotes(e.target.value)}
                  placeholder="e.g. Gate Code #4012"
                  className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                />
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="btn-aurora"
              >
                <span>Continue to Package Details</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="border-b border-[#707777]/30 pb-4">
              <h2 className="text-2xl font-matter font-medium text-[#ffffff] tracking-[-0.02em]">
                Package Classification & Declared Value
              </h2>
            </div>

            <div>
              <label className="block text-xs font-matter font-medium uppercase tracking-[0.08em] text-[#bbc7c6] mb-2">Category</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'standard', cat: 'Parcels & Documents' },
                  { id: 'food', cat: 'Thermal Food & Groceries' },
                  { id: 'pharmacy', cat: 'Pharmacy & Health' },
                  { id: 'retail', cat: 'Retail & Shopping' },
                ].map((item) => (
                  <button
                    key={item.cat}
                    type="button"
                    onClick={() => {
                      setPackageCategory(item.cat);
                      setServiceType(item.id as DeliveryServiceType);
                    }}
                    className={`p-4 rounded-[8px] text-left border transition-colors ${
                      packageCategory === item.cat
                        ? 'border-[#cbfffc] bg-[#012624] text-[#ffffff] font-medium'
                        : 'border-[#707777]/30 bg-[#011d1c] text-[#bbc7c6]'
                    }`}
                  >
                    <div className="text-xs font-matter">{item.cat}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-matter font-medium uppercase tracking-[0.08em] text-[#bbc7c6] mb-2">Size Tier</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: 'small', title: 'Small / Document', desc: 'Up to 2kg (envelope, medicine)', fee: 'Included in base' },
                  { id: 'medium', title: 'Medium Box / Meal', desc: '2kg to 5kg (shoebox, grocery)', fee: '+ R15' },
                  { id: 'large', title: 'Large Cargo Top-Box', desc: '5kg to 10kg (maximum box)', fee: '+ R30' }
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setPackageSize(s.id as PackageSize)}
                    className={`p-4 rounded-[8px] text-left border transition-colors ${
                      packageSize === s.id
                        ? 'border-[#cbfffc] bg-[#012624] text-[#ffffff]'
                        : 'border-[#707777]/30 bg-[#011d1c] text-[#bbc7c6]'
                    }`}
                  >
                    <div className="font-matter font-medium text-xs text-[#ffffff]">{s.title}</div>
                    <div className="text-[10px] text-[#bbc7c6] mt-0.5">{s.desc}</div>
                    <div className="text-[10px] text-[#edfffe] mt-2 font-mono">{s.fee}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Item Description</label>
                <input
                  type="text"
                  value={packageDescription}
                  onChange={(e) => setPackageDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Approx. Value (ZAR)</label>
                <input
                  type="number"
                  value={declaredValueZar}
                  onChange={(e) => setDeclaredValueZar(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                  required
                />
              </div>
            </div>

            <div className="flex justify-between pt-4">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="btn-kelp"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="btn-aurora"
              >
                <span>Continue to Timing</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="border-b border-[#707777]/30 pb-4">
              <h2 className="text-2xl font-matter font-medium text-[#ffffff] tracking-[-0.02em]">
                Timing Preference
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div
                onClick={() => setIsScheduled(false)}
                className={`cursor-pointer p-6 rounded-[8px] border transition-colors ${
                  !isScheduled
                    ? 'border-[#cbfffc] bg-[#012624]'
                    : 'border-[#707777]/30 bg-[#011d1c]'
                }`}
              >
                <div className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#cbfffc] mb-1">
                  IMMEDIATE DISPATCH
                </div>
                <h3 className="font-matter font-medium text-lg text-[#ffffff]">Rapid Courier (30–45 Mins)</h3>
                <p className="text-xs font-matter text-[#bbc7c6] mt-1">
                  Nearest rider dispatched immediately upon checkout.
                </p>
              </div>

              <div
                onClick={() => setIsScheduled(true)}
                className={`cursor-pointer p-6 rounded-[8px] border transition-colors ${
                  isScheduled
                    ? 'border-[#cbfffc] bg-[#012624]'
                    : 'border-[#707777]/30 bg-[#011d1c]'
                }`}
              >
                <div className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#bbc7c6] mb-1">
                  PRE-SCHEDULED
                </div>
                <h3 className="font-matter font-medium text-lg text-[#ffffff]">Scheduled Time Slot</h3>
                <p className="text-xs font-matter text-[#bbc7c6] mt-1">
                  Pre-allocate a guaranteed delivery window for later.
                </p>
              </div>
            </div>

            {isScheduled && (
              <div className="bg-[#012624] p-4 rounded-[8px] border border-[#707777]/30">
                <label className="block text-xs font-matter text-[#bbc7c6] mb-1.5">Select Window:</label>
                <select
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#011d1c] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                >
                  <option value="Today: 17:30 - 18:15">Today: 17:30 - 18:15</option>
                  <option value="Today: 19:00 - 19:45">Today: 19:00 - 19:45</option>
                  <option value="Tomorrow: 08:30 - 09:15">Tomorrow: 08:30 - 09:15</option>
                </select>
              </div>
            )}

            <div className="flex justify-between pt-4">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="btn-kelp"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="btn-aurora"
              >
                <span>Review & Confirm</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4 */}
        {step === 4 && (
          <form onSubmit={handleSubmitOrder} className="space-y-6">
            <div className="border-b border-[#707777]/30 pb-4">
              <h2 className="text-2xl font-matter font-medium text-[#ffffff] tracking-[-0.02em]">
                Review & Confirm Dispatch
              </h2>
            </div>

            <div className="bg-[#011d1c] rounded-[12px] p-6 border border-[#707777]/30 space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-[#707777]/20">
                <div>
                  <span className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#bbc7c6]">ROUTE:</span>
                  <div className="font-matter font-medium text-base text-[#ffffff]">
                    {pickupSuburb} → {deliverySuburb}
                  </div>
                </div>
                <span className="text-xs bg-[#012624] px-3 py-1 rounded-[6px] border border-[#707777]/40 text-[#cbfffc] font-mono">
                  {quote.distanceKm} km
                </span>
              </div>

              <div className="space-y-2 text-xs font-matter text-[#bbc7c6]">
                <div className="flex justify-between">
                  <span>Base Fare (First 3km):</span>
                  <span className="text-[#ffffff]">R{quote.basePrice}</span>
                </div>
                {quote.sizeFee > 0 && (
                  <div className="flex justify-between">
                    <span>Package Surcharge:</span>
                    <span className="text-[#ffffff]">+R{quote.sizeFee}</span>
                  </div>
                )}
                {quote.rushFee > 0 && (
                  <div className="flex justify-between">
                    <span>Express Dispatch:</span>
                    <span className="text-[#ffffff]">+R{quote.rushFee}</span>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#707777]/20 flex justify-between items-baseline">
                <span className="text-xs font-matter uppercase tracking-[0.12em] text-[#ffffff]">Total (ZAR):</span>
                <span className="text-4xl font-matter font-medium text-[#fde9ff] tracking-[-0.04em]">
                  R{quote.totalZar}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-matter font-medium uppercase tracking-[0.08em] text-[#bbc7c6] mb-2">Payment Method</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'card', label: 'Card Payment' },
                  { id: 'instant_eft', label: 'Ozow Instant EFT' },
                  { id: 'snapscan', label: 'SnapScan' },
                  { id: 'cash_on_delivery', label: 'Cash Handover' },
                ].map((pm) => (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id as PaymentMethod)}
                    className={`p-3 rounded-[6px] border text-center transition-colors ${
                      paymentMethod === pm.id
                        ? 'border-[#cbfffc] bg-[#012624] text-[#ffffff] font-medium'
                        : 'border-[#707777]/30 bg-[#011d1c] text-[#bbc7c6]'
                    }`}
                  >
                    <div className="text-xs font-matter">{pm.label}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-between pt-4">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="btn-kelp"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button
                type="submit"
                className="btn-aurora py-4 px-8"
              >
                <span>Confirm & Dispatch (R{quote.totalZar})</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        {/* STEP 5: SUCCESS */}
        {step === 5 && createdOrderId && (
          <div className="text-center py-8 space-y-6">
            <div className="w-14 h-14 rounded-[6px] bg-[#012624] border border-[#cbfffc] text-[#cbfffc] mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <h2 className="text-3xl font-matter font-medium text-[#ffffff] tracking-[-0.04em]">
                Dispatch Order Confirmed
              </h2>
              <p className="text-xs font-matter text-[#bbc7c6]">
                Rider assigned on the Bloemfontein telemetry grid.
              </p>
            </div>

            <div className="bg-[#011d1c] max-w-md mx-auto p-5 rounded-[12px] border border-[#707777]/30 text-left space-y-2 text-xs font-matter">
              <div className="flex justify-between items-center pb-2 border-b border-[#707777]/20">
                <span className="text-[#bbc7c6]">Tracking ID:</span>
                <span className="font-mono font-medium text-[#fde9ff] text-sm">{createdOrderId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#bbc7c6]">Target Arrival:</span>
                <span className="text-[#ffffff]">~{quote.etaMinutes} minutes</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#bbc7c6]">Route:</span>
                <span className="text-[#ffffff]">{pickupSuburb} → {deliverySuburb}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2 max-w-md mx-auto">
              <button
                onClick={() => {
                  setSelectedTrackingId(createdOrderId);
                  setCurrentTab('tracking');
                }}
                className="btn-aurora"
              >
                <span>Live Radar Telemetry</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => setCurrentTab('portal-customer')}
                className="btn-kelp"
              >
                <span>Customer Portal</span>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
