import React from 'react';
import {
  ArrowRight,
  ChevronDown,
  MapPin,
  Phone,
  Star,
  Truck,
} from 'lucide-react';
import type {
  Branch,
  GalleryItem,
  MenuFilterTab,
  MenuItem,
  SiteConfig,
} from '../types/cms';
import { FoodImage } from '../components/FoodImage';
import { HeroBackground } from '../components/HeroBackground';
import { CATEGORY_LABELS, formatEtb } from '../utils/menuLogic';
import {
  CUSTOMER_TESTIMONIALS,
  IMG_BRANCH_INTERIOR,
  IMG_CHEESE_PULL,
  IMG_DRINKS,
} from '../data/seedData';

interface HomePageProps {
  siteConfig: SiteConfig;
  menuItems: MenuItem[];
  branches: Branch[];
  galleryItems: GalleryItem[];
  onNavigate: (path: string) => void;
  onSelectMenuTab: (tab: MenuFilterTab) => void;
  onOpenOrderModal: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  siteConfig,
  menuItems,
  branches,
  galleryItems,
  onNavigate,
  onSelectMenuTab,
  onOpenOrderModal,
}) => {
  const publishedMenu = menuItems.filter((m) => m.status === 'published');
  const featuredBurgers = siteConfig.featuredItemIds
    .map((id) => publishedMenu.find((m) => m.id === id))
    .filter((m): m is MenuItem => Boolean(m));

  const fallbackFeatured =
    featuredBurgers.length > 0
      ? featuredBurgers
      : publishedMenu.filter((m) => m.category === 'beef' || m.category === 'chicken').slice(0, 3);

  const featuredIds = new Set(fallbackFeatured.map((m) => m.id));
  const bestsellers = publishedMenu
    .filter(
      (m) =>
        m.isBestseller &&
        !featuredIds.has(m.id) &&
        (m.category === 'beef' ||
          m.category === 'chicken' ||
          m.category === 'sides' ||
          m.category === 'milkshakes' ||
          m.category === 'mojitos')
    )
    .slice(0, 6);

  const galleryPreview = galleryItems.filter((g) => g.status === 'published').slice(0, 6);

  const categoryCards: Array<{ tab: MenuFilterTab; title: string; count: number; samplePrice: string }> = [
    {
      tab: 'beef',
      title: 'Beef Burgers',
      count: publishedMenu.filter((m) => m.category === 'beef').length,
      samplePrice: 'From 475 ETB',
    },
    {
      tab: 'chicken',
      title: 'Chicken & Specials',
      count: publishedMenu.filter((m) => m.category === 'chicken').length,
      samplePrice: 'From 395 ETB',
    },
    {
      tab: 'sides',
      title: 'Fries, Nuggets & Kids',
      count: publishedMenu.filter((m) => m.category === 'sides' || m.category === 'kids').length,
      samplePrice: 'From 295 ETB',
    },
    {
      tab: 'milkshakes',
      title: 'Milkshakes, Mojitos & Drinks',
      count: publishedMenu.filter(
        (m) => m.category === 'milkshakes' || m.category === 'mojitos' || m.category === 'juices'
      ).length,
      samplePrice: 'From 250 ETB',
    },
  ];

  const sectionRenderers: Record<string, React.ReactNode> = {
    hero: (
      <section
        key="hero"
        className="relative bg-[#0B0B0D] text-white overflow-hidden border-b border-white/10"
      >
        <HeroBackground
          src={IMG_BRANCH_INTERIOR}
          alt="CHOKE BURGER Addis Ababa kitchen atmosphere"
          eager
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-16 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28">
          <div className="max-w-3xl space-y-5 sm:space-y-6">
            <p className="text-xs font-medium tracking-wide text-neutral-300">
              Addis Ababa · Lebu · Kazanchis · Tulu Dimtu · Ayat
            </p>
            <h1 className="font-display text-[2.25rem] sm:text-5xl lg:text-[3.75rem] font-extrabold leading-[1.05] tracking-tight text-white max-w-2xl">
              {siteConfig.heroHeadline}
            </h1>
              <p className="text-base sm:text-lg text-neutral-300 max-w-lg leading-relaxed">
                {siteConfig.heroSubheadline}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('/menu')}
                  className="inline-flex items-center gap-2 px-5 sm:px-6 py-3 rounded-lg bg-[#E51919] hover:bg-[#C41414] text-white font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{siteConfig.primaryCtaLabel}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/locations')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white/10 hover:bg-white/15 text-white font-medium text-sm border border-white/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <MapPin className="w-4 h-4 text-[#FBB019]" aria-hidden="true" />
                  <span>{siteConfig.secondaryCtaLabel}</span>
                </button>
              </div>

              {/* Direct Call + KLIK 664 / Beu 9533 Dispatch Line */}
              <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-neutral-300">
                <button
                  type="button"
                  onClick={onOpenOrderModal}
                  className="inline-flex items-center gap-1.5 font-medium text-white hover:text-[#FBB019] transition-colors cursor-pointer"
                >
                  <Phone className="w-3.5 h-3.5 text-[#FBB019]" aria-hidden="true" />
                  <span>Call a Branch</span>
                </button>
                <span className="text-neutral-600" aria-hidden="true">·</span>
                <a
                  href="tel:664"
                  className="font-mono font-semibold text-[#FBB019] hover:text-white transition-colors"
                >
                  KLIK 664
                </a>
                <span className="text-neutral-600" aria-hidden="true">·</span>
                <a
                  href="tel:9533"
                  className="font-mono font-semibold text-[#FBB019] hover:text-white transition-colors"
                >
                  Beu 9533
                </a>
            </div>
          </div>

          <div className="hidden sm:flex mt-12 items-center justify-center">
            <a
              href="#featured-burgers"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-400 hover:text-white transition-colors"
            >
              <span>Scroll to discover</span>
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    ),

    featured: (
      <section key="featured" id="featured-burgers" className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#E51919]">Signature Builds</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111113]">
                Featured Burgers
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/menu')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#111113] hover:text-[#E51919] transition-colors self-start sm:self-auto cursor-pointer"
            >
              <span>View Full Menu</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {fallbackFeatured.map((item) => (
              <article
                key={item.id}
                className="group flex flex-col justify-between gap-4"
              >
                <div className="space-y-4">
                  <div className="aspect-[4/3] rounded-xl overflow-hidden bg-neutral-100 border border-neutral-200">
                    <FoodImage
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs text-neutral-500 font-medium">
                      <span>{CATEGORY_LABELS[item.category]}</span>
                      {item.isBestseller && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-neutral-700">Bestseller</span>
                        </>
                      )}
                      {item.isSpicy && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#E51919]">Spicy</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#111113]">
                      {item.name}
                    </h3>
                    <p className="text-sm text-neutral-600 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-neutral-200">
                  <span className="font-mono text-base font-bold text-[#111113] tabular-nums">
                    {formatEtb(item.priceEtb)}
                  </span>
                  <button
                    type="button"
                    onClick={onOpenOrderModal}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111113] hover:bg-[#E51919] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Phone className="w-3 h-3" aria-hidden="true" />
                    <span>Call to Order</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    ),

    experience: (
      <section key="experience" className="py-16 sm:py-24 bg-[#F7F7F8] border-y border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 aspect-[4/3] rounded-2xl overflow-hidden border border-neutral-200 bg-neutral-100">
            <FoodImage
              src={IMG_CHEESE_PULL}
              alt="Freshly grilled double cheeseburger cheese pull at CHOKE BURGER"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-semibold text-[#E51919]">The CHOKE Craft</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111113]">
              Flame-Seared Burgers. Unmatched Addis Flavor.
            </h2>
            <p className="text-base text-neutral-600 leading-relaxed">
              Every CHOKE BURGER kitchen is built around serious burger craft: double and triple seared beef patties, crunchy golden chicken fillets, melted cheddar, toasted brioche, and house Choke sauce—completed with seasoned fries, mojitos, and spun milkshakes.
            </p>
            <div className="grid grid-cols-2 gap-8 pt-5 border-t border-neutral-200">
              <div>
                <div className="font-mono text-2xl sm:text-3xl font-bold text-[#111113] tabular-nums">
                  4
                </div>
                <p className="text-xs text-neutral-600 mt-1">
                  Addis Ababa kitchens: Lebu, Kazanchis, Tulu Dimtu, Ayat
                </p>
              </div>
              <div>
                <div className="font-mono text-2xl sm:text-3xl font-bold text-[#111113] tabular-nums">
                  {publishedMenu.length}+
                </div>
                <p className="text-xs text-neutral-600 mt-1">
                  Freshly prepared beef &amp; chicken burgers, fries, shakes &amp; drinks
                </p>
              </div>
            </div>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => onNavigate('/about')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#111113] hover:text-[#E51919] transition-colors cursor-pointer"
              >
                <span>Read Our Story</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>
    ),

    bestsellers: bestsellers.length > 0 ? (
      <section key="bestsellers" className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#E51919]">Menu Highlights</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111113]">
                Kitchen Favorites
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/menu')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#111113] hover:text-[#E51919] transition-colors self-start sm:self-auto cursor-pointer"
            >
              <span>See Full Menu</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 divide-y divide-neutral-200 border-y border-neutral-200">
            {bestsellers.map((item) => (
              <div
                key={item.id}
                className="py-5 flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-base font-bold text-[#111113]">
                      {item.name}
                    </h3>
                    <span className="text-xs text-neutral-400">·</span>
                    <span className="text-xs text-neutral-500">
                      {CATEGORY_LABELS[item.category]}
                    </span>
                  </div>
                  <p className="text-sm text-neutral-600 line-clamp-1">{item.description}</p>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span className="font-mono text-sm font-bold text-[#111113] tabular-nums">
                    {formatEtb(item.priceEtb)}
                  </span>
                  <button
                    type="button"
                    onClick={onOpenOrderModal}
                    className="text-xs font-semibold text-[#E51919] hover:underline cursor-pointer"
                  >
                    Order
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    ) : null,

    'menu-preview': (
      <section key="menu-preview" className="py-16 sm:py-20 bg-[#F7F7F8] border-y border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#E51919]">Browse by Category</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111113]">
                Explore the Menu
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/menu')}
              className="px-4 py-2 rounded-lg bg-[#111113] hover:bg-[#E51919] text-white text-sm font-semibold transition-colors self-start sm:self-auto cursor-pointer"
            >
              Browse All Categories
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {categoryCards.map((cat) => (
              <button
                key={cat.tab}
                type="button"
                onClick={() => {
                  onSelectMenuTab(cat.tab);
                  onNavigate('/menu');
                }}
                className="text-left p-6 rounded-xl bg-white border border-neutral-200 hover:border-[#E51919] transition-colors flex flex-col justify-between gap-6 cursor-pointer"
              >
                <div>
                  <span className="font-mono text-xs font-medium text-neutral-500 tabular-nums">
                    {cat.count} items · {cat.samplePrice}
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#111113] mt-1.5">
                    {cat.title}
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E51919]">
                  <span>Explore</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
    ),

    locations: (
      <section key="locations" className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#E51919]">Four Addis Ababa Locations</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111113]">
                Find Your Nearest CHOKE BURGER
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/locations')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#111113] hover:text-[#E51919] transition-colors self-start sm:self-auto cursor-pointer"
            >
              <span>All Branch Pages</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {branches.map((branch) => (
              <div
                key={branch.id}
                className="rounded-xl bg-white border border-neutral-200 overflow-hidden flex flex-col justify-between"
              >
                <div className="aspect-[16/10] overflow-hidden bg-neutral-100">
                  <FoodImage
                    src={branch.imageUrl}
                    alt={`CHOKE BURGER ${branch.name} branch`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <h3 className="font-display text-lg font-bold text-[#111113]">
                      {branch.name}
                    </h3>
                    <p className="text-xs text-neutral-600">{branch.address}</p>
                    <p className="text-xs text-neutral-500">{branch.hours}</p>
                  </div>

                  <div className="space-y-2 pt-3 border-t border-neutral-200">
                    <a
                      href={`tel:${branch.phone}`}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-[#E51919] hover:bg-[#C41414] text-white font-mono text-xs font-bold tabular-nums transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Call {branch.phone}</span>
                    </a>
                    <div className="grid grid-cols-2 gap-2">
                      <a
                        href={branch.mapDirectionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1 py-2 px-2 rounded-lg border border-neutral-200 hover:border-neutral-400 text-xs font-medium text-[#111113] transition-colors"
                      >
                        <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Directions</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => onNavigate(`/locations/${branch.slug}`)}
                        className="inline-flex items-center justify-center py-2 px-2 rounded-lg border border-neutral-200 hover:border-neutral-400 text-xs font-medium text-[#111113] transition-colors cursor-pointer"
                      >
                        Branch Info
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    ),

    gallery: (
      <section key="gallery" className="py-16 sm:py-20 bg-[#F7F7F8] border-y border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#E51919]">Gallery</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111113]">
                Straight From the Grill
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/gallery')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#111113] hover:text-[#E51919] cursor-pointer"
            >
              <span>Open Full Gallery</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {galleryPreview.map((photo) => (
              <figure key={photo.id} className="group space-y-2.5">
                <div className="aspect-[4/3] rounded-xl overflow-hidden bg-neutral-200 border border-neutral-200">
                  <FoodImage
                    src={photo.imageUrl}
                    alt={photo.altText || photo.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <figcaption className="flex items-center justify-between text-sm">
                  <span className="font-medium text-[#111113]">{photo.title}</span>
                  <span className="text-xs text-neutral-500 capitalize">
                    {photo.category.replace('_', ' ')}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    ),

    reviews: (
      <section key="reviews" className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="mb-10 space-y-1.5">
            <p className="text-xs font-semibold text-[#E51919]">Guest Voices</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111113]">
              Why Addis Keeps Coming Back
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CUSTOMER_TESTIMONIALS.map((rev) => (
              <blockquote
                key={rev.id}
                className="p-6 rounded-xl bg-white border border-neutral-200 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1 text-[#FBB019]" aria-label={`${rev.rating} out of 5 stars`}>
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                  <p className="text-sm text-neutral-700 leading-relaxed">“{rev.quote}”</p>
                </div>
                <footer className="pt-3 border-t border-neutral-100">
                  <div className="font-display font-bold text-sm text-[#111113]">{rev.name}</div>
                  <div className="text-xs text-neutral-500">{rev.role}</div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>
    ),

    social: (
      <section key="social" className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="rounded-2xl border border-neutral-200 bg-[#F7F7F8] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-xs font-semibold text-[#E51919]">@chokeburger</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111113]">
                Follow CHOKE BURGER on Instagram &amp; TikTok
              </h2>
              <p className="text-sm text-neutral-600 max-w-xl">
                Fresh cheese pulls, milkshake drops, and branch updates across Addis Ababa.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={siteConfig.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#111113] hover:bg-[#E51919] text-white font-semibold text-xs transition-colors"
                >
                  Instagram
                </a>
                <a
                  href={siteConfig.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-neutral-200 hover:border-neutral-400 text-[#111113] font-semibold text-xs transition-colors"
                >
                  TikTok
                </a>
              </div>
            </div>
            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              <div className="aspect-square rounded-xl overflow-hidden border border-neutral-200">
                <FoodImage
                  src={IMG_DRINKS}
                  alt="CHOKE BURGER strawberry mojito and chocolate milkshake"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-square rounded-xl overflow-hidden border border-neutral-200">
                <FoodImage
                  src={IMG_BRANCH_INTERIOR}
                  alt="CHOKE BURGER Addis Ababa restaurant atmosphere"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    ),

    conversion: (
      <section key="conversion" className="py-16 sm:py-20 bg-[#F7F7F8] border-t border-neutral-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="rounded-2xl bg-white border border-neutral-200 p-8 sm:p-12 text-center space-y-5">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111113]">
              Ready to Order from CHOKE BURGER?
            </h2>
            <p className="text-sm sm:text-base text-neutral-600 max-w-2xl mx-auto">
              Call Lebu, Kazanchis, Tulu Dimtu, or Ayat directly—or dispatch delivery anywhere in Addis Ababa via KLIK (664) or Beu (9533).
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={onOpenOrderModal}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#E51919] hover:bg-[#C41414] text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                <span>Call to Order</span>
              </button>
              <a
                href="tel:664"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#111113] hover:bg-black text-white font-mono font-bold text-sm transition-colors"
              >
                <Truck className="w-4 h-4 text-[#FBB019]" aria-hidden="true" />
                <span>KLIK · 664</span>
              </a>
              <a
                href="tel:9533"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#FBB019] hover:bg-[#e59e0d] text-[#111113] font-mono font-bold text-sm transition-colors"
              >
                <Truck className="w-4 h-4" aria-hidden="true" />
                <span>Beu · 9533</span>
              </a>
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="px-5 py-3 rounded-lg bg-white border border-neutral-200 hover:border-neutral-400 text-[#111113] font-semibold text-sm transition-colors cursor-pointer"
              >
                Catering &amp; Group Inquiries
              </button>
            </div>
          </div>
        </div>
      </section>
    ),
  };

  const orderedKeys =
    siteConfig.sectionOrder && siteConfig.sectionOrder.length > 0
      ? siteConfig.sectionOrder
      : Object.keys(sectionRenderers);

  return <div>{orderedKeys.map((key) => sectionRenderers[key] ?? null)}</div>;
};
