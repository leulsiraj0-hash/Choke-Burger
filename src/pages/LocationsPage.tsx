import React from 'react';
import { ArrowRight, Clock, MapPin, Megaphone, Phone, Truck } from 'lucide-react';
import type { Branch } from '../types/cms';
import { FoodImage } from '../components/FoodImage';
import { HeroBackground } from '../components/HeroBackground';
import { IMG_BRANCH_INTERIOR } from '../data/seedData';

interface LocationsPageProps {
  branches: Branch[];
  onNavigate: (path: string) => void;
}

export const LocationsPage: React.FC<LocationsPageProps> = ({ branches, onNavigate }) => {
  return (
    <div className="bg-[#F7F7F8] min-h-screen pb-20">
      <section className="relative bg-[#0B0B0D] text-white py-14 sm:py-20 overflow-hidden border-b border-white/10">
        <HeroBackground
          src={IMG_BRANCH_INTERIOR}
          alt="CHOKE BURGER Addis Ababa restaurant interior"
          eager
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3">
            <p className="text-xs font-medium text-[#FBB019]">
              Addis Ababa Branch Directory
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white max-w-3xl">
              Four Neighborhoods. One Standard.
            </h1>
            <p className="text-sm sm:text-base text-neutral-300 max-w-2xl">
              Visit CHOKE BURGER in Lebu, Kazanchis, Tulu Dimtu, or Ayat for flame-seared smash burgers and crispy chicken—or call KLIK 664 / Beu 9533 for citywide delivery.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href="tel:664"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#E51919] hover:bg-[#C41414] text-white font-mono text-xs font-bold transition-colors"
            >
              <Truck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>KLIK · 664</span>
            </a>
            <a
              href="tel:9533"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#FBB019] hover:bg-[#e59e0d] text-[#111113] font-mono text-xs font-bold transition-colors"
            >
              <Truck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Beu · 9533</span>
            </a>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-2 gap-8">
        {branches.map((branch) => (
          <article
            key={branch.id}
            className="rounded-xl bg-white border border-neutral-200 overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div className="aspect-[16/9] bg-neutral-100 overflow-hidden">
                <FoodImage
                  src={branch.imageUrl}
                  alt={`CHOKE BURGER ${branch.name} restaurant interior`}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <p className="text-xs font-semibold text-[#E51919]">
                    Addis Ababa Branch
                  </p>
                  <h2 className="font-display text-2xl font-bold text-[#111113] mt-0.5">
                    CHOKE BURGER — {branch.name}
                  </h2>
                </div>

                <div className="space-y-2 text-sm text-neutral-700">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#E51919] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{branch.address}</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-[#E51919] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{branch.hours}</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Megaphone className="w-4 h-4 text-[#E51919] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{branch.announcement}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-6 pb-6 pt-4 border-t border-neutral-100 flex flex-wrap items-center gap-3">
              <a
                href={`tel:${branch.phone}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#E51919] hover:bg-[#C41414] text-white font-mono text-xs font-bold tabular-nums transition-colors"
              >
                <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Call {branch.phone}</span>
              </a>

              <a
                href={branch.mapDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-white border border-neutral-200 hover:border-neutral-400 text-[#111113] text-xs font-semibold transition-colors"
              >
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Get Directions</span>
              </a>

              <button
                type="button"
                onClick={() => onNavigate(`/locations/${branch.slug}`)}
                className="ml-auto inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#111113] hover:bg-black text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <span>Branch Page</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
};
