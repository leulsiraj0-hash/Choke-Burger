import React, { useEffect, useRef } from 'react';
import { IMG_TRIPLE_BURGER } from '../data/seedData';
import { FoodImage } from './FoodImage';

export const BurgerHero3D: React.FC = () => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const applyScrollTransform = () => {
      const card = cardRef.current;
      const stage = stageRef.current;
      const shadow = shadowRef.current;
      if (!card || !stage) return;

      const y = window.scrollY || 0;
      const progress = prefersReduced ? 0 : Math.min(1, Math.max(0, y / 620));

      stage.dataset.scrollProgress = progress.toFixed(3);

      // Strictly scroll-driven 3D perspective depth: motionless when scrollY === 0
      const translateY = progress * 40;
      const translateZ = progress * 24;
      const rotateX = progress * 8.5;
      const rotateY = -progress * 10.5;
      const scale = 1 + progress * 0.045;

      card.style.transform = `perspective(1200px) translate3d(0px, ${translateY.toFixed(
        2
      )}px, ${translateZ.toFixed(2)}px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(
        2
      )}deg) scale(${scale.toFixed(4)})`;

      if (shadow) {
        shadow.style.transform = `translate3d(${(progress * 12).toFixed(2)}px, ${(
          progress * 8
        ).toFixed(2)}px, 0px) scale(${(1 - progress * 0.07).toFixed(4)})`;
        shadow.style.opacity = `${(0.7 - progress * 0.22).toFixed(2)}`;
      }
    };

    applyScrollTransform();

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        applyScrollTransform();
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={stageRef}
      data-testid="burger-hero-stage"
      data-scroll-progress="0.000"
      className="relative w-full py-2 sm:py-4 flex items-center justify-center"
    >
      {/* Subtle studio shadow under frame */}
      <div
        ref={shadowRef}
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-2 inset-x-10 h-8 rounded-full bg-black/70 blur-xl will-change-transform"
      />

      {/* Real Burger Photography in Minimalist 3D Perspective Stage */}
      <div
        ref={cardRef}
        data-testid="burger-hero-photo-card"
        style={{
          transform: 'perspective(1200px) translate3d(0px, 0px, 0px) rotateX(0deg) rotateY(0deg) scale(1)',
          transformStyle: 'preserve-3d',
        }}
        className="relative w-full max-w-[540px] aspect-[4/3] rounded-2xl overflow-hidden border border-white/15 bg-[#141417] shadow-[0_28px_64px_-20px_rgba(0,0,0,0.85)] will-change-transform"
      >
        <FoodImage
          src={IMG_TRIPLE_BURGER}
          alt="CHOKE BURGER Triple Beef Choke Special flame-seared burger"
          eager
          className="w-full h-full object-cover"
        />
      </div>
    </div>
  );
};
