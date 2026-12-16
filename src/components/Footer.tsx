import React from 'react';
import { Phone, MapPin, Instagram } from 'lucide-react';
import type { Branch, SiteConfig } from '../types/cms';
import { ChokeLogo } from './ChokeLogo';

interface FooterProps {
  branches: Branch[];
  siteConfig: SiteConfig;
  onNavigate: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  branches,
  siteConfig,
  onNavigate,
}) => {
  return (
    <footer className="bg-[#0B0B0D] text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand Column */}
        <div className="space-y-4">
          <ChokeLogo variant="light" />
          <p className="text-sm text-neutral-400 leading-relaxed max-w-xs">
            Specialty smash beef and crispy chicken burgers across four Addis Ababa kitchens.
          </p>

          {/* Delivery Partners */}
          <div className="pt-1 space-y-2">
            <div className="text-xs font-medium text-neutral-400">
              Delivery Partners
            </div>
            <div className="flex items-center gap-2.5">
              <a
                href="tel:664"
                className="inline-flex items-center justify-center px-3.5 py-2 rounded-lg bg-[#E51919] hover:bg-[#C41414] text-white font-mono text-xs font-bold transition-colors"
              >
                KLIK · 664
              </a>
              <a
                href="tel:9533"
                className="inline-flex items-center justify-center px-3.5 py-2 rounded-lg bg-[#FBB019] hover:bg-[#eab308] text-[#111113] font-mono text-xs font-bold transition-colors"
              >
                Beu · 9533
              </a>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <a
              href={siteConfig.instagramUrl || 'https://www.instagram.com/chokeburger/'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-300 hover:text-white transition-colors"
            >
              <Instagram className="w-4 h-4" aria-hidden="true" />
              <span>Instagram</span>
            </a>
            <span className="text-neutral-600" aria-hidden="true">·</span>
            <a
              href={siteConfig.tiktokUrl || 'https://www.tiktok.com/@chokeburger'}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-neutral-300 hover:text-white transition-colors"
            >
              TikTok
            </a>
          </div>
        </div>

        {/* Navigation Links */}
        <div>
          <h3 className="text-xs font-semibold text-neutral-400 mb-4">
            Explore
          </h3>
          <ul className="space-y-2.5 text-sm">
            {[
              { label: 'Full Menu', path: '/menu' },
              { label: 'Four Locations', path: '/locations' },
              { label: 'About CHOKE', path: '/about' },
              { label: 'Food Gallery', path: '/gallery' },
              { label: 'Catering & Support', path: '/contact' },
              { label: 'CMS Admin', path: '/admin' },
            ].map((link) => (
              <li key={link.path}>
                <a
                  href={link.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(link.path);
                  }}
                  className="text-neutral-300 hover:text-white transition-colors"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* 4 Branches Direct Directory */}
        <div className="lg:col-span-2">
          <h3 className="text-xs font-semibold text-neutral-400 mb-4">
            Addis Ababa Branches — Call Directly
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {branches.map((branch) => (
              <div
                key={branch.id}
                className="p-4 rounded-xl border border-white/10 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <a
                    href={`/locations/${branch.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/locations/${branch.slug}`);
                    }}
                    className="font-display font-bold text-base text-white hover:text-[#FBB019] transition-colors"
                  >
                    {branch.name}
                  </a>
                  <a
                    href={branch.mapDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Directions to ${branch.name} branch`}
                    className="text-xs text-neutral-400 hover:text-white inline-flex items-center gap-1"
                  >
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Map</span>
                  </a>
                </div>
                <p className="text-xs text-neutral-400">{branch.address}</p>
                <a
                  href={`tel:${branch.phone}`}
                  className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-[#FBB019] hover:text-white transition-colors pt-1 tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{branch.phone}</span>
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-16 md:pb-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-neutral-400">
          <p>© {new Date().getFullYear()} CHOKE BURGER Addis Ababa. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a href="/sitemap.xml" className="hover:text-white transition-colors">
              Sitemap
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/contact');
              }}
              className="hover:text-white transition-colors"
            >
              Catering &amp; Support
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
