import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { FAQ_ITEMS } from '../data/bloemfonteinData';
import { 
  ChevronDown, 
  ChevronUp, 
  ArrowUpRight,
  CheckCircle2
} from 'lucide-react';

export const HelpCenterPage: React.FC = () => {
  const { createTicket } = useApp();

  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [orderId, setOrderId] = useState('');
  const [category, setCategory] = useState<'delivery_delay' | 'damaged_item' | 'driver_feedback' | 'billing' | 'general'>('general');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !subject || !message) return;

    createTicket({
      userName: name,
      userEmail: email,
      orderId: orderId.trim() || undefined,
      category,
      subject,
      initialMessage: message
    });
    setSubmitted(true);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-16 space-y-16">
      
      <div className="space-y-3 max-w-2xl">
        <div className="eyebrow-label text-[#edfffe]">OPERATIONS DESK</div>
        <h1 className="text-4xl sm:text-5xl font-matter font-medium text-[#ffffff] tracking-[-0.04em]">
          Support & Incident Center
        </h1>
        <p className="text-base font-matter text-[#bbc7c6]">
          Live dispatch desk monitoring and ticketing active daily from 07:00 to 22:00.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card-deep p-6 space-y-2">
          <div className="eyebrow-label text-[#edfffe]">HOTLINE</div>
          <div className="font-matter font-medium text-xl text-[#ffffff]">+27 51 400 2000</div>
          <span className="text-xs font-matter text-[#cbfffc]">Live Daily 07:00–22:00</span>
        </div>

        <div className="card-deep p-6 space-y-2">
          <div className="eyebrow-label text-[#edfffe]">WHATSAPP DESK</div>
          <div className="font-matter font-medium text-xl text-[#ffffff]">+27 82 990 4400</div>
          <span className="text-xs font-matter text-[#bbc7c6]">Direct rider / customer link</span>
        </div>

        <div className="card-deep p-6 space-y-2">
          <div className="eyebrow-label text-[#edfffe]">EMAIL DISPATCH</div>
          <div className="font-matter font-medium text-xl text-[#ffffff]">dispatch@swiftmoto.co.za</div>
          <span className="text-xs font-matter text-[#bbc7c6]">Corporate inquiries & claims</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Form */}
        <div className="lg:col-span-6">
          <div className="card-kelp p-8">
            {!submitted ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="border-b border-[#707777]/30 pb-3">
                  <h3 className="font-matter font-medium text-xl text-[#ffffff]">Open Support Ticket</h3>
                  <p className="text-xs font-matter text-[#bbc7c6]">Direct response from central dispatch</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Your Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Lerato Khumalo"
                      className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. lerato@gmail.com"
                      className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as any)}
                      className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                    >
                      <option value="general" className="bg-[#012624]">General Inquiry</option>
                      <option value="delivery_delay" className="bg-[#012624]">Delivery Delay</option>
                      <option value="damaged_item" className="bg-[#012624]">Item Issue</option>
                      <option value="billing" className="bg-[#012624]">Billing / Invoice</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Tracking ID</label>
                    <input
                      type="text"
                      value={orderId}
                      onChange={(e) => setOrderId(e.target.value)}
                      placeholder="e.g. SM-8841-BFN"
                      className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Subject</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Brief description of incident..."
                    className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Details</label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Provide details on how we can assist..."
                    rows={4}
                    className="w-full p-3 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn-aurora w-full py-3.5"
                >
                  <span>Submit Ticket</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <div className="text-center py-10 space-y-4">
                <div className="w-12 h-12 rounded-[6px] bg-[#012624] border border-[#cbfffc] text-[#cbfffc] mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="font-matter font-medium text-xl text-[#ffffff]">Ticket Dispatched</h3>
                <p className="text-xs font-matter text-[#bbc7c6]">
                  Your ticket has been logged with Bloemfontein dispatch.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="btn-kelp"
                >
                  Submit Another
                </button>
              </div>
            )}
          </div>
        </div>

        {/* FAQs */}
        <div className="lg:col-span-6 space-y-3">
          <div className="eyebrow-label text-[#edfffe] mb-2">FREQUENT INQUIRIES</div>
          {FAQ_ITEMS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="bg-[#003734] rounded-[12px] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full p-4 text-left flex items-center justify-between gap-4"
                >
                  <span className="font-matter font-medium text-sm text-[#ffffff]">{faq.q}</span>
                  {isOpen ? <ChevronUp className="w-4 h-4 text-[#cbfffc]" /> : <ChevronDown className="w-4 h-4 text-[#bbc7c6]" />}
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 text-xs font-matter text-[#bbc7c6] leading-[1.4] border-t border-[#707777]/20 pt-2.5">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </div>

    </div>
  );
};
