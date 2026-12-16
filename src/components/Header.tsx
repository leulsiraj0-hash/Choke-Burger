import React, { useEffect, useRef, useState } from 'react';
import { Menu, Phone, X } from 'lucide-react';
import { ChokeLogo } from './ChokeLogo';

interface HeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onOpenOrderModal: () => void;
}

const NAV_ITEMS = [
  { label: 'Home', path: '/' },
  { label: 'Menu', path: '/menu' },
  { label: 'Locations', path: '/locations' },
  { label: 'Gallery', path: '/gallery' },
  { label: 'About', path: '/about' },
];

export const Header: React.FC<HeaderProps> = ({
  currentPath,
  onNavigate,
  onOpenOrderModal,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hiddenOnScroll, setHiddenOnScroll] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    lastScrollY.current = window.scrollY;
    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY.current;
      if (Math.abs(delta) < 4) return;
      if (currentY <= 40 || mobileMenuOpen) {
        setHiddenOnScroll(false);
      } else if (delta > 0 && currentY > 56) {
        setHiddenOnScroll(true);
      } else if (delta < 0) {
        setHiddenOnScroll(false);
      }
      lastScrollY.current = currentY;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [mobileMenuOpen]);

  const handleNav = (path: string) => {
    setMobileMenuOpen(false);
    onNavigate(path);
  };

  return (
    <header
      className={`sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-neutral-200 transition-transform duration-200 will-change-transform ${
        hiddenOnScroll && !mobileMenuOpen ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Logo */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleNav('/');
          }}
          className="whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E51919] rounded-md"
        >
          <ChokeLogo variant="dark" />
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.path === '/'
                ? currentPath === '/'
                : currentPath.startsWith(item.path);
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(item.path);
                }}
                className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors border-b-2 py-1 ${
                  isActive
                    ? 'text-[#E51919] border-[#E51919] font-semibold'
                    : 'text-neutral-600 border-transparent hover:text-[#111113] hover:border-neutral-300'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Primary CTA + mobile drawer toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenOrderModal}
            className="hidden sm:inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#E51919] hover:bg-[#C41414] hover:-translate-y-0.5 hover:shadow-xs rounded-lg transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Phone className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Call to Order</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-neutral-200 text-[#111113] hover:bg-neutral-100 cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden border-t border-neutral-200 bg-white px-4 py-4 space-y-1"
        >
          {[
            ...NAV_ITEMS,
            { label: 'Contact & Catering', path: '/contact' },
            { label: 'Admin Dashboard', path: '/admin' },
          ].map((item) => (
            <a
              key={item.path}
              href={item.path}
              onClick={(e) => {
                e.preventDefault();
                handleNav(item.path);
              }}
              className={`block px-3 py-2.5 rounded-lg text-base font-medium ${
                currentPath === item.path
                  ? 'bg-[#E51919]/10 text-[#E51919] font-semibold'
                  : 'text-[#111113] hover:bg-neutral-100'
              }`}
            >
              {item.label}
            </a>
          ))}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenOrderModal();
              }}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#E51919] text-white font-semibold text-sm cursor-pointer"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>Call to Order · KLIK 664 · Beu 9533</span>
            </button>
          </div>
        </nav>
      )}
    </header>
  );
};
