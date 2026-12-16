import React from 'react';
import { Phone, Truck } from 'lucide-react';

interface FloatingMobileBarProps {
  primaryPhone: string;
  onOpenOrderModal: () => void;
}

export const FloatingMobileBar: React.FC<FloatingMobileBarProps> = ({
  primaryPhone,
  onOpenOrderModal,
}) => {
  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-30 h-12 bg-[#0B0B0D] border-t border-white/15 grid grid-cols-2">
      <a
        href={`tel:${primaryPhone}`}
        className="flex items-center justify-center gap-2 text-xs font-semibold text-white border-r border-white/15 active:bg-white/10"
      >
        <Phone className="w-4 h-4 text-[#FBB019]" aria-hidden="true" />
        <span>Call Branch</span>
      </a>
      <button
        type="button"
        onClick={onOpenOrderModal}
        className="flex items-center justify-center gap-1.5 text-xs font-semibold bg-[#E51919] text-white active:bg-[#C41414] cursor-pointer"
      >
        <Truck className="w-4 h-4" aria-hidden="true" />
        <span>KLIK 664 · Beu 9533</span>
      </button>
    </div>
  );
};
