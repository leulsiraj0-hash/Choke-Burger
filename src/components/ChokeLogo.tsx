import React from 'react';

interface ChokeLogoProps {
  variant?: 'dark' | 'light';
  showMark?: boolean;
}

export const CHOKE_LOGO_SRC = '/assets/aistudio/photo_2026-12-16_12-02-48_2b000896.jpg';

export const ChokeLogo: React.FC<ChokeLogoProps> = ({
  variant = 'dark',
  showMark = true,
}) => {
  const textColor = variant === 'light' ? 'text-white' : 'text-[#111113]';
  const badgeFrame =
    variant === 'light'
      ? 'bg-white ring-2 ring-[#FBB019]/70'
      : 'bg-white ring-1 ring-black/15';

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none ${textColor}`}>
      {showMark && (
        <span
          className={`inline-flex items-center justify-center w-9 h-9 rounded-full overflow-hidden shrink-0 ${badgeFrame}`}
        >
          <img
            src={CHOKE_LOGO_SRC}
            alt="CHOKE BURGER emblem"
            className="w-full h-full object-contain scale-105"
          />
        </span>
      )}
      <span className="font-display text-lg sm:text-xl font-extrabold tracking-tight uppercase">
        CHOKE <span className="text-[#E51919]">BURGER</span>
      </span>
    </span>
  );
};
