import React, { useMemo, useState } from 'react';
import { Instagram, X } from 'lucide-react';
import type { GalleryCategory, GalleryItem, SiteConfig } from '../types/cms';
import { FoodImage } from '../components/FoodImage';
import { HeroBackground } from '../components/HeroBackground';
import { IMG_DRINKS } from '../data/seedData';

interface GalleryPageProps {
  galleryItems: GalleryItem[];
  siteConfig: SiteConfig;
}

const GALLERY_FILTERS: Array<{ id: 'all' | GalleryCategory; label: string }> = [
  { id: 'all', label: 'All Photos' },
  { id: 'burgers', label: 'Signature Burgers' },
  { id: 'cheese_pulls', label: 'Cheese Pulls' },
  { id: 'drinks', label: 'Mojitos & Shakes' },
  { id: 'interiors', label: 'Interiors' },
  { id: 'behind_the_scenes', label: 'Behind the Scenes' },
];

export const GalleryPage: React.FC<GalleryPageProps> = ({ galleryItems, siteConfig }) => {
  const [filter, setFilter] = useState<'all' | GalleryCategory>('all');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const visibleItems = useMemo(() => {
    return galleryItems
      .filter((g) => g.status === 'published')
      .filter((g) => (filter === 'all' ? true : g.category === filter))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [galleryItems, filter]);

  return (
    <div className="bg-[#F7F7F8] min-h-screen pb-20">
      <section className="relative bg-[#0B0B0D] text-white py-14 sm:py-18 overflow-hidden border-b border-white/10">
        <HeroBackground
          src={IMG_DRINKS}
          alt="CHOKE BURGER drinks and kitchen photography"
          eager
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3">
            <p className="text-xs font-medium text-[#FBB019]">
              CHOKE BURGER Gallery
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
              Smash Sear, Cheese Pulls &amp; Crispy Crunch
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={siteConfig.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#E51919] hover:bg-[#C41414] text-white text-xs font-semibold transition-colors"
            >
              <Instagram className="w-4 h-4" aria-hidden="true" />
              <span>Instagram</span>
            </a>
            <a
              href={siteConfig.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-medium border border-white/15 transition-colors"
            >
              <span>TikTok</span>
            </a>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center gap-2 overflow-x-auto pb-6">
          {GALLERY_FILTERS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                filter === tab.id
                  ? 'bg-[#111113] text-white'
                  : 'bg-white text-neutral-700 border border-neutral-200 hover:border-neutral-400'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {visibleItems.length === 0 ? (
          <div className="rounded-xl bg-white border border-neutral-200 p-12 text-center">
            <p className="font-display text-lg font-bold text-[#111113]">
              No published photos in this category yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxItem(item)}
                className="group text-left rounded-xl overflow-hidden bg-white border border-neutral-200 focus-visible:outline-2 focus-visible:outline-[#E51919] cursor-pointer"
              >
                <div className="aspect-[4/3] overflow-hidden bg-neutral-100">
                  <FoodImage
                    src={item.imageUrl}
                    alt={item.altText || item.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="px-4 py-3 flex items-center justify-between gap-2">
                  <span className="font-display font-bold text-sm text-[#111113]">
                    {item.title}
                  </span>
                  <span className="text-xs text-neutral-500 capitalize">
                    {item.category.replace('_', ' ')}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
        >
          <div className="relative max-w-4xl w-full rounded-2xl overflow-hidden bg-[#0B0B0D] border border-white/15">
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              aria-label="Close photo preview"
              className="absolute top-3 right-3 z-10 p-2 rounded-full bg-black/75 text-white hover:bg-black cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
            <div className="aspect-[16/10] bg-black">
              <FoodImage
                src={lightboxItem.imageUrl}
                alt={lightboxItem.altText || lightboxItem.title}
                eager
                className="w-full h-full object-contain"
              />
            </div>
            <div className="px-6 py-4 text-white flex items-center justify-between">
              <span className="font-display font-bold text-base">{lightboxItem.title}</span>
              <span className="text-xs text-neutral-400 capitalize">
                {lightboxItem.category.replace('_', ' ')}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
