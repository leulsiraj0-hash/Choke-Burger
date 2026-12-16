import React, { useState } from 'react';
import { X, Phone, MessageCircle, MapPin, Truck, Clock } from 'lucide-react';
import type { Branch, SiteConfig } from '../types/cms';

interface OrderModalProps {
  open: boolean;
  onClose: () => void;
  branches: Branch[];
  siteConfig: SiteConfig;
}

export const OrderModal: React.FC<OrderModalProps> = ({
  open,
  onClose,
  branches,
  siteConfig,
}) => {
  const [selectedBranchId, setSelectedBranchId] = useState<string>(branches[0]?.id || 'lebu');

  if (!open) return null;

  const activeBranch = branches.find((b) => b.id === selectedBranchId) || branches[0];

  const whatsappClean = siteConfig.whatsappNumber.replace(/\D/g, '');
  const whatsappUrl = whatsappClean
    ? `https://wa.me/${whatsappClean}?text=${encodeURIComponent(
        `Hello CHOKE BURGER ${activeBranch?.name || ''}! I'd like to call or ask about menu items.`
      )}`
    : '';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 overflow-y-auto"
    >
      <div className="w-full max-w-xl rounded-2xl bg-white text-[#111113] border border-neutral-200 shadow-2xl overflow-hidden my-auto">
        <div className="px-6 py-4 bg-[#0B0B0D] text-white flex items-center justify-between">
          <div>
            <h2 id="order-modal-title" className="font-display text-lg font-bold">
              Call to Order &amp; Delivery Partners
            </h2>
            <p className="text-xs text-neutral-400">
              Call any CHOKE BURGER kitchen directly or dispatch via KLIK or Beu
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close call to order modal"
            className="p-2 rounded-lg text-neutral-300 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[82vh] overflow-y-auto">
          {/* Delivery Partners: KLIK 664 & Beu 9533 */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-neutral-500">
              <Truck className="w-4 h-4 text-[#E51919]" aria-hidden="true" />
              <span>Delivery Partner Hotlines</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href="tel:664"
                className="flex items-center justify-between p-4 rounded-xl bg-[#E51919] hover:bg-[#C41414] text-white transition-colors"
              >
                <div>
                  <div className="text-xs text-white/80 font-medium">KLIK Delivery</div>
                  <div className="font-display text-lg font-bold">Call KLIK</div>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/20 font-mono text-base font-bold tabular-nums">
                  <Phone className="w-4 h-4" aria-hidden="true" />
                  <span>664</span>
                </span>
              </a>

              <a
                href="tel:9533"
                className="flex items-center justify-between p-4 rounded-xl bg-[#FBB019] hover:bg-[#e59e0d] text-[#111113] transition-colors"
              >
                <div>
                  <div className="text-xs text-[#111113]/75 font-medium">Beu Delivery</div>
                  <div className="font-display text-lg font-bold">Call Beu</div>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111113] text-[#FBB019] font-mono text-base font-bold tabular-nums">
                  <Phone className="w-4 h-4" aria-hidden="true" />
                  <span>9533</span>
                </span>
              </a>
            </div>
          </div>

          {/* Direct Branch Selection */}
          <div className="border-t border-neutral-200 pt-5 space-y-3">
            <label className="block text-xs font-semibold text-neutral-500">
              Or Call Your Nearest Kitchen
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {branches.map((branch) => {
                const selected = branch.id === activeBranch?.id;
                return (
                  <button
                    key={branch.id}
                    type="button"
                    onClick={() => setSelectedBranchId(branch.id)}
                    className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#111113] text-white border-[#111113]'
                        : 'bg-[#F7F7F8] text-[#111113] border-neutral-200 hover:border-[#E51919]'
                    }`}
                  >
                    <div className="font-display font-bold text-sm">{branch.name}</div>
                    <div
                      className={`font-mono text-xs mt-0.5 tabular-nums ${
                        selected ? 'text-[#FBB019]' : 'text-neutral-600'
                      }`}
                    >
                      {branch.phone}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Branch Direct Call + Directions */}
          {activeBranch && (
            <div className="rounded-xl bg-[#F7F7F8] border border-neutral-200 p-4 space-y-4">
              <div className="space-y-1">
                <div className="font-display text-base font-bold text-[#111113]">
                  CHOKE BURGER — {activeBranch.name}
                </div>
                <p className="text-xs text-neutral-600">{activeBranch.address}</p>
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-700">
                  <Clock className="w-3.5 h-3.5 text-[#E51919]" aria-hidden="true" />
                  <span>{activeBranch.hours}</span>
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <a
                  href={`tel:${activeBranch.phone}`}
                  className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#E51919] hover:bg-[#C41414] text-white font-semibold text-sm transition-colors"
                >
                  <Phone className="w-4 h-4" aria-hidden="true" />
                  <span>Call {activeBranch.name} ({activeBranch.phone})</span>
                </a>

                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold text-sm transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>
                )}

                <a
                  href={activeBranch.mapDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-white border border-neutral-200 hover:border-neutral-400 text-[#111113] font-medium text-sm transition-colors"
                >
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                  <span>Directions</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
