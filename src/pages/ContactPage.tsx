import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, Phone, Send, Truck } from 'lucide-react';
import type { Branch, InquiryType } from '../types/cms';
import { FAQ_ITEMS, IMG_COFFEE_FRIES } from '../data/seedData';
import { validateInquiryInput } from '../utils/menuLogic';
import { submitCustomerInquiry } from '../services/firebase';
import { HeroBackground } from '../components/HeroBackground';

interface ContactPageProps {
  branches: Branch[];
}

export const ContactPage: React.FC<ContactPageProps> = ({ branches }) => {
  const [type, setType] = useState<InquiryType>('catering');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [branchId, setBranchId] = useState(branches[0]?.id || 'lebu');
  const [guestCount, setGuestCount] = useState(20);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateInquiryInput({
      type,
      customerName,
      phone,
      email,
      branchId,
      guestCount: type === 'catering' ? guestCount : 1,
      message,
    });
    setErrors(check.errors);
    if (!check.valid) return;

    setSubmitting(true);
    try {
      const id = await submitCustomerInquiry({
        type,
        customerName: customerName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        branchId,
        guestCount: type === 'catering' ? guestCount : 1,
        message: message.trim(),
      });
      setSubmittedRef(id);
      setMessage('');
    } catch {
      setErrors({
        form: 'Unable to submit inquiry right now. Please call your chosen branch directly.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F7F7F8] min-h-screen pb-20">
      <section className="relative bg-[#0B0B0D] text-white py-14 sm:py-18 overflow-hidden border-b border-white/10">
        <HeroBackground
          src={IMG_COFFEE_FRIES}
          alt="CHOKE BURGER fries and drinks counter"
          eager
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 space-y-3">
          <p className="text-xs font-medium text-[#FBB019]">
            Call to Order · Catering · Delivery Partners
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
            Catering, Events &amp; Direct Order Lines
          </h1>
          <p className="text-sm sm:text-base text-neutral-300 max-w-2xl">
            Call any CHOKE BURGER kitchen directly, dispatch delivery through KLIK (664) or Beu (9533), or submit a group catering inquiry below.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Form Column */}
        <div className="lg:col-span-7 rounded-xl bg-white border border-neutral-200 p-6 sm:p-8">
          <div className="flex flex-wrap gap-2 mb-6">
            {(
              [
                { id: 'catering', label: 'Catering & Bulk Events' },
                { id: 'general', label: 'General Question' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setType(tab.id);
                  setSubmittedRef(null);
                  setErrors({});
                }}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  type === tab.id
                    ? 'bg-[#111113] text-white'
                    : 'bg-[#F7F7F8] text-neutral-700 hover:text-[#111113]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {submittedRef ? (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-6 text-emerald-950 space-y-2">
              <div className="flex items-center gap-2 font-display font-bold text-lg">
                <CheckCircle2 className="w-5 h-5 text-emerald-700" aria-hidden="true" />
                <span>Inquiry Submitted</span>
              </div>
              <p className="text-sm">
                Thank you, {customerName}. Your inquiry (Reference #{submittedRef.slice(0, 8)}) has been saved for our team.
              </p>
              <button
                type="button"
                onClick={() => setSubmittedRef(null)}
                className="mt-2 px-4 py-2 rounded-lg bg-[#111113] text-white text-xs font-semibold cursor-pointer"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-semibold mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Mekdes Abebe"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#F7F7F8] border border-neutral-200 text-sm focus:bg-white focus:outline-2 focus:outline-[#E51919]"
                  />
                  {errors.customerName && (
                    <p className="text-xs text-[#E51919] font-semibold mt-1">{errors.customerName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-phone" className="block text-xs font-semibold mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="09..."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#F7F7F8] border border-neutral-200 text-sm focus:bg-white focus:outline-2 focus:outline-[#E51919]"
                  />
                  {errors.phone && (
                    <p className="text-xs text-[#E51919] font-semibold mt-1">{errors.phone}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-semibold mb-1.5">
                    Email (Optional)
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#F7F7F8] border border-neutral-200 text-sm focus:bg-white focus:outline-2 focus:outline-[#E51919]"
                  />
                  {errors.email && (
                    <p className="text-xs text-[#E51919] font-semibold mt-1">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-branch" className="block text-xs font-semibold mb-1.5">
                    Preferred Branch
                  </label>
                  <select
                    id="contact-branch"
                    value={branchId}
                    onChange={(e) => setBranchId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#F7F7F8] border border-neutral-200 text-sm focus:bg-white focus:outline-2 focus:outline-[#E51919]"
                  >
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.phone})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {type === 'catering' && (
                <div>
                  <label htmlFor="contact-guests" className="block text-xs font-semibold mb-1.5">
                    Estimated Guest Count (Minimum 5)
                  </label>
                  <input
                    id="contact-guests"
                    type="number"
                    min={5}
                    max={1000}
                    value={guestCount}
                    onChange={(e) => setGuestCount(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#F7F7F8] border border-neutral-200 text-sm font-mono tabular-nums focus:bg-white focus:outline-2 focus:outline-[#E51919]"
                  />
                  {errors.guestCount && (
                    <p className="text-xs text-[#E51919] font-semibold mt-1">{errors.guestCount}</p>
                  )}
                </div>
              )}

              <div>
                <label htmlFor="contact-message" className="block text-xs font-semibold mb-1.5">
                  Event or Question Details *
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us the burgers, date/time, and neighborhood..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#F7F7F8] border border-neutral-200 text-sm focus:bg-white focus:outline-2 focus:outline-[#E51919]"
                />
                {errors.message && (
                  <p className="text-xs text-[#E51919] font-semibold mt-1">{errors.message}</p>
                )}
              </div>

              {errors.form && (
                <p role="alert" className="text-xs text-[#E51919] font-semibold">
                  {errors.form}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#E51919] hover:bg-[#C41414] text-white font-semibold text-sm transition-colors cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>{submitting ? 'Submitting...' : 'Submit Inquiry'}</span>
              </button>
            </form>
          )}
        </div>

        {/* Direct Phone Numbers + Delivery Partners + FAQ */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-xl bg-[#0B0B0D] text-white p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#FBB019]">
              <Truck className="w-4 h-4" aria-hidden="true" />
              <span>Delivery Partners</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <a
                href="tel:664"
                className="p-3.5 rounded-lg bg-[#E51919] hover:bg-[#C41414] text-white flex items-center justify-between font-bold text-sm transition-colors"
              >
                <span>KLIK</span>
                <span className="font-mono text-base tabular-nums">664</span>
              </a>
              <a
                href="tel:9533"
                className="p-3.5 rounded-lg bg-[#FBB019] hover:bg-[#e59e0d] text-[#111113] flex items-center justify-between font-bold text-sm transition-colors"
              >
                <span>Beu</span>
                <span className="font-mono text-base tabular-nums">9533</span>
              </a>
            </div>

            <h2 className="font-display text-lg font-bold pt-2 border-t border-white/10">
              Direct Branch Lines
            </h2>
            <div className="space-y-2.5">
              {branches.map((branch) => (
                <a
                  key={branch.id}
                  href={`tel:${branch.phone}`}
                  className="flex items-center justify-between p-3.5 rounded-lg bg-white/[0.05] hover:bg-white/10 transition-colors"
                >
                  <div>
                    <div className="font-display font-bold text-sm">{branch.name}</div>
                    <div className="text-xs text-neutral-400">{branch.hours}</div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-[#FBB019] tabular-nums">
                    <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{branch.phone}</span>
                  </span>
                </a>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-white border border-neutral-200 p-6 space-y-3">
            <h2 className="font-display text-xl font-bold text-[#111113]">
              Frequently Asked Questions
            </h2>
            <div className="divide-y divide-neutral-200">
              {FAQ_ITEMS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={faq.q} className="py-3">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between gap-3 text-left text-sm font-semibold text-[#111113] cursor-pointer"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-2 text-xs text-neutral-600 leading-relaxed">{faq.a}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
