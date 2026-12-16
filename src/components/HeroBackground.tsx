import React, { useState } from 'react';

interface HeroBackgroundProps {
  src?: string;
  alt?: string;
  eager?: boolean;
}

export const HeroBackground: React.FC<HeroBackgroundProps> = ({
  src,
  alt = '',
  eager = true,
}) => {
  const [failed, setFailed] = useState(false);

  return (
    <div
      data-testid="hero-bg-placeholder"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#0D0D10]"
    >
      {/* Subtle architectural grid placeholder backdrop */}
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Atmospheric photo placeholder layer */}
      {src && !failed && (
        <img
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="absolute inset-0 w-full h-full object-cover opacity-35 scale-[1.02]"
        />
      )}

      {/* Measured contrast scrim for crisp >= 7:1 headline legibility */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0D]/92 via-[#0B0B0D]/76 to-[#0B0B0D]/58" />
    </div>
  );
};
