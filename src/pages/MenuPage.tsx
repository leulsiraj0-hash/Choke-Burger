import React, { useMemo, useState } from 'react';
import {
  Flame,
  Leaf,
  Phone,
  Search,
  Sparkles,
} from 'lucide-react';
import type { MenuFilterTab, MenuItem } from '../types/cms';
import {
  CATEGORY_LABELS,
  FILTER_TAB_LABELS,
  filterMenuItems,
  formatEtb,
} from '../utils/menuLogic';
import { FoodImage } from '../components/FoodImage';

interface MenuPageProps {
  menuItems: MenuItem[];
  activeTab: MenuFilterTab;
  onChangeTab: (tab: MenuFilterTab) => void;
  onOpenOrderModal: () => void;
}

const FILTER_TABS: MenuFilterTab[] = [
  'all',
  'burgers',
  'chicken',
  'beef',
  'sides',
  'hot_drinks',
  'cold_drinks',
  'mojitos',
  'juices',
  'milkshakes',
  'kids',
  'addons',
];

export const MenuPage: React.FC<MenuPageProps> = ({
  menuItems,
  activeTab,
  onChangeTab,
  onOpenOrderModal,
}) => {
  const [search, setSearch] = useState('');

  const filteredItems = useMemo(
    () =>
      filterMenuItems(menuItems, {
        tab: activeTab,
        search,
      }),
    [menuItems, activeTab, search]
  );

  return (
    <div className="bg-[#F7F7F8] min-h-screen pb-16">
      <h1 className="sr-only">CHOKE BURGER Menu</h1>

      {/* Compact Search & Category Toolbar (Scrolls naturally with page) */}
      <section className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 space-y-1.5">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
            <div className="relative flex-1 max-w-sm">
              <Search
                className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search burgers, fries, shakes..."
                aria-label="Search menu items"
                className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-[#F7F7F8] border border-neutral-200 text-xs transition-colors focus:bg-white focus:outline-2 focus:outline-[#E51919]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-start sm:justify-end gap-2">
              <button
                type="button"
                onClick={onOpenOrderModal}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-neutral-200 text-[#111113] hover:border-[#E51919] hover:text-[#E51919] hover:-translate-y-0.5 hover:shadow-xs font-medium text-[11px] transition-all duration-200 whitespace-nowrap cursor-pointer"
              >
                <Phone className="w-3 h-3 text-[#E51919] shrink-0" aria-hidden="true" />
                <span>Call Branch</span>
              </button>
              <a
                href="tel:664"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#111113] hover:bg-[#E51919] hover:-translate-y-0.5 hover:shadow-xs text-white font-mono text-[11px] font-semibold transition-all duration-200 whitespace-nowrap"
              >
                <img
                  src="/assets/aistudio/klik_7b737303.png"
                  alt="KLIK logo"
                  className="w-3.5 h-3.5 rounded-full object-cover shrink-0"
                />
                <span>KLIK 664</span>
              </a>
              <a
                href="tel:9533"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FBB019] hover:bg-[#e59e0d] hover:-translate-y-0.5 hover:shadow-xs text-[#111113] font-mono text-[11px] font-semibold transition-all duration-200 whitespace-nowrap"
              >
                <img
                  src="/assets/aistudio/idZh5S8qoD_logos_12f92bc9.jpeg"
                  alt="Beu logo"
                  className="w-3.5 h-3.5 rounded-full object-cover bg-white shrink-0"
                />
                <span>Beu 9533</span>
              </a>
            </div>
          </div>

          {/* Interactive Category Filter Buttons */}
          <div
            role="tablist"
            aria-label="Menu Categories"
            className="flex items-center gap-1.5 overflow-x-auto pt-0.5 pb-1"
          >
            {FILTER_TABS.map((tab) => {
              const active = activeTab === tab;
              const isKids = tab === 'kids';
              const buttonStyle = isKids
                ? active
                  ? 'bg-[#E51919] text-white border border-[#E51919] shadow-xs'
                  : 'bg-[#FBB019] text-[#111113] border border-[#e59e0d] hover:bg-[#e59e0d] hover:-translate-y-0.5 hover:shadow-xs'
                : active
                  ? 'bg-[#111113] text-white border border-[#111113] shadow-xs'
                  : 'bg-white text-neutral-600 border border-neutral-200 hover:border-[#111113] hover:bg-neutral-50 hover:text-[#111113] hover:-translate-y-0.5 hover:shadow-xs';
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onChangeTab(tab)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer ${buttonStyle}`}
                >
                  {FILTER_TAB_LABELS[tab]}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2-Column Menu Grid (Fits 2×2 = 4 items cleanly on screen, scrollable for all items) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-5">
        {filteredItems.length === 0 ? (
          <div className="rounded-xl bg-white border border-neutral-200 p-12 text-center space-y-3">
            <p className="font-display text-xl font-bold text-[#111113]">
              No menu items match "{search}"
            </p>
            <p className="text-sm text-neutral-600">
              Try clearing your search or switching to All Menu.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                onChangeTab('all');
              }}
              className="px-4 py-2 rounded-lg bg-[#E51919] hover:bg-[#C41414] hover:-translate-y-0.5 hover:shadow-xs text-white text-xs font-semibold transition-all duration-200 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
            {filteredItems.map((item) => (
              <article
                key={item.id}
                className="rounded-xl bg-white border border-neutral-200 p-3 flex items-center gap-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm"
              >
                <div className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-lg overflow-hidden bg-neutral-100">
                  <FoodImage
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center flex-wrap gap-1.5 text-[10px] text-neutral-500 font-medium">
                    <span>{CATEGORY_LABELS[item.category]}</span>
                    {item.isBestseller && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-neutral-700 font-semibold">
                          <Sparkles className="w-2.5 h-2.5 text-[#FBB019]" aria-hidden="true" />
                          <span>Bestseller</span>
                        </span>
                      </>
                    )}
                    {item.isSpicy && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-[#E51919] font-semibold">
                          <Flame className="w-2.5 h-2.5" aria-hidden="true" />
                          <span>Spicy</span>
                        </span>
                      </>
                    )}
                    {item.isVegetarian && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <Leaf className="w-2.5 h-2.5" aria-hidden="true" />
                          <span>Vegetarian</span>
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="font-display text-sm sm:text-base font-bold text-[#111113] leading-snug truncate">
                      {item.name}
                    </h2>
                    <span className="font-mono text-xs sm:text-sm font-bold text-[#111113] tabular-nums shrink-0">
                      {formatEtb(item.priceEtb)}
                    </span>
                  </div>

                  <p className="text-xs text-neutral-600 leading-snug line-clamp-2">
                    {item.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
