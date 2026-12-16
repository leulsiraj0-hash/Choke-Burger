import React from 'react';
import { ArrowLeft, Clock, MapPin, Megaphone, Phone, Truck } from 'lucide-react';
import type { Branch, MenuItem } from '../types/cms';
import { FoodImage } from '../components/FoodImage';
import { HeroBackground } from '../components/HeroBackground';
import { formatEtb } from '../utils/menuLogic';

interface BranchDetailPageProps {
  branch: Branch;
  allBranches: Branch[];
  menuItems: MenuItem[];
  onNavigate: (path: string) => void;
  onOpenOrderModal: () => void;
}

export const BranchDetailPage: React.FC<BranchDetailPageProps> = ({
  branch,
  allBranches,
  menuItems,
  onNavigate,
  onOpenOrderModal,
}) => {
  const bestsellers = menuItems
    .filter((m) => m.status === 'published' && m.isBestseller)
    .slice(0, 4);

  const mapEmbedUrl = `https://maps.google.com/maps?q=${branch.latitude},${branch.longitude}&z=15&output=embed`;

  const localBusinessJsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: `CHOKE BURGER – ${branch.name}`,
    telephone: `+251${branch.phone.replace(/^0/, '')}`,
    servesCuisine: ['Burgers', 'Crispy Chicken Burgers', 'Fries', 'Milkshakes'],
    address: {
      '@type': 'PostalAddress',
      streetAddress: branch.address,
      addressLocality: 'Addis Ababa',
      addressCountry: 'ET',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: branch.latitude,
      longitude: branch.longitude,
    },
  });

  return (
    <div className="bg-[#F7F7F8] min-h-screen pb-20">
      <script type="application/ld+json">{localBusinessJsonLd}</script>

      {/* Branch Hero with Placeholder Background */}
      <section className="relative bg-[#0B0B0D] text-white py-12 sm:py-16 overflow-hidden border-b border-white/10">
        <HeroBackground
          src={branch.imageUrl}
          alt={`CHOKE BURGER ${branch.name} dining space`}
          eager
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-neutral-400">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="hover:text-white"
            >
              Home
            </a>
            <span aria-hidden="true">/</span>
            <a
              href="/locations"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/locations');
              }}
              className="hover:text-white"
            >
              Locations
            </a>
            <span aria-hidden="true">/</span>
            <span className="text-[#FBB019] font-medium">{branch.name}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs font-medium text-[#FBB019]">
                Burger Restaurant in {branch.name}, Addis Ababa
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
                CHOKE BURGER — {branch.name}
              </h1>
              <p className="text-sm sm:text-base text-neutral-300 max-w-xl">
                {branch.seoDescription}
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={`tel:${branch.phone}`}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#E51919] hover:bg-[#C41414] text-white font-mono text-sm font-bold tabular-nums transition-colors"
                >
                  <Phone className="w-4 h-4" aria-hidden="true" />
                  <span>Call {branch.phone}</span>
                </a>
                <a
                  href="tel:664"
                  className="inline-flex items-center gap-1.5 px-4 py-3 rounded-lg bg-[#FBB019] hover:bg-[#e59e0d] text-[#111113] font-mono text-xs font-bold transition-colors"
                >
                  <Truck className="w-4 h-4" aria-hidden="true" />
                  <span>KLIK 664</span>
                </a>
                <a
                  href="tel:9533"
                  className="inline-flex items-center gap-1.5 px-4 py-3 rounded-lg bg-[#FBB019] hover:bg-[#e59e0d] text-[#111113] font-mono text-xs font-bold transition-colors"
                >
                  <Truck className="w-4 h-4" aria-hidden="true" />
                  <span>Beu 9533</span>
                </a>
                <a
                  href={branch.mapDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-white/10 hover:bg-white/15 text-white text-sm font-medium border border-white/15 transition-colors"
                >
                  <MapPin className="w-4 h-4 text-[#FBB019]" aria-hidden="true" />
                  <span>Get Directions</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 aspect-[16/10] rounded-2xl overflow-hidden border border-white/15">
              <FoodImage
                src={branch.imageUrl}
                alt={`CHOKE BURGER ${branch.name} dining space`}
                eager
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Branch Details + Embedded Google Map */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-5">
          <div className="p-6 rounded-xl bg-white border border-neutral-200 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#111113]">
              Branch Information
            </h2>
            <div className="space-y-3 text-sm text-neutral-700">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#E51919] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-[#111113]">Address</div>
                  <div>{branch.address}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#E51919] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-[#111113]">Direct Branch Phone</div>
                  <a
                    href={`tel:${branch.phone}`}
                    className="font-mono font-bold text-[#E51919] hover:underline tabular-nums"
                  >
                    {branch.phone}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#E51919] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-[#111113]">Opening Hours</div>
                  <div>{branch.hours}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Megaphone className="w-4 h-4 text-[#E51919] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-[#111113]">Branch Announcement</div>
                  <div>{branch.announcement}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Truck className="w-4 h-4 text-[#E51919] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-[#111113]">Pickup &amp; Delivery Partners</div>
                  <div>{branch.deliveryNote}</div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenOrderModal}
              className="w-full py-3 px-4 rounded-lg bg-[#111113] hover:bg-[#E51919] text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              Call to Order · KLIK 664 · Beu 9533
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-xl overflow-hidden border border-neutral-200 bg-white">
            <div className="px-5 py-3 border-b border-neutral-200 flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#111113]">
                Google Map — {branch.name}
              </h2>
              <a
                href={branch.mapDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-[#E51919] hover:underline"
              >
                Open in Google Maps →
              </a>
            </div>
            <iframe
              title={`Google Map for CHOKE BURGER ${branch.name}`}
              src={mapEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-72 sm:h-80 border-0"
            />
          </div>

          <div className="p-6 rounded-xl bg-white border border-neutral-200 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#111113]">
                Popular at {branch.name}
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('/menu')}
                className="text-xs font-semibold text-[#E51919] hover:underline cursor-pointer"
              >
                Full Menu →
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {bestsellers.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-lg bg-[#F7F7F8] border border-neutral-200 flex items-center justify-between gap-3"
                >
                  <span className="text-sm font-medium text-[#111113]">{item.name}</span>
                  <span className="font-mono text-xs font-bold text-[#E51919] tabular-nums shrink-0">
                    {formatEtb(item.priceEtb)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Other Branches Switcher */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-neutral-200 pt-8">
          <button
            type="button"
            onClick={() => onNavigate('/locations')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#111113] hover:text-[#E51919] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to All Branches</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {allBranches
              .filter((b) => b.id !== branch.id)
              .map((other) => (
                <button
                  key={other.id}
                  type="button"
                  onClick={() => onNavigate(`/locations/${other.slug}`)}
                  className="px-3.5 py-2 rounded-lg bg-white border border-neutral-200 hover:border-[#E51919] text-xs font-semibold text-[#111113] cursor-pointer"
                >
                  {other.name} ({other.phone})
                </button>
              ))}
          </div>
        </div>
      </section>
    </div>
  );
};
