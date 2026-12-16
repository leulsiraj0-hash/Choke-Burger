import {
  SEED_BRANCHES,
  SEED_CHECKLIST,
  SEED_GALLERY_ITEMS,
  SEED_MENU_ITEMS,
  SEED_SEO_PAGES,
  SEED_SITE_CONFIG,
} from '../data/seedData';
import type {
  Branch,
  ChecklistItem,
  GalleryItem,
  Inquiry,
  InquiryStatus,
  MenuItem,
  SeoPage,
  SiteConfig,
} from '../types/cms';

const STORAGE_KEYS = {
  menuItems: 'choke_burger_menu_items_v1',
  branches: 'choke_burger_branches_v1',
  galleryItems: 'choke_burger_gallery_items_v1',
  siteConfig: 'choke_burger_site_config_v1',
  seoPages: 'choke_burger_seo_pages_v1',
  inquiries: 'choke_burger_inquiries_v1',
  checklist: 'choke_burger_checklist_v1',
} as const;

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadStorefrontData(): {
  menuItems: MenuItem[];
  branches: Branch[];
  galleryItems: GalleryItem[];
  siteConfig: SiteConfig;
  seoPages: SeoPage[];
} {
  return {
    menuItems: readStorage<MenuItem[]>(STORAGE_KEYS.menuItems, SEED_MENU_ITEMS),
    branches: readStorage<Branch[]>(STORAGE_KEYS.branches, SEED_BRANCHES),
    galleryItems: readStorage<GalleryItem[]>(STORAGE_KEYS.galleryItems, SEED_GALLERY_ITEMS),
    siteConfig: readStorage<SiteConfig>(STORAGE_KEYS.siteConfig, SEED_SITE_CONFIG),
    seoPages: readStorage<SeoPage[]>(STORAGE_KEYS.seoPages, SEED_SEO_PAGES),
  };
}

export function fetchAdminDashboardData(): {
  inquiries: Inquiry[];
  checklistItems: ChecklistItem[];
} {
  return {
    inquiries: readStorage<Inquiry[]>(STORAGE_KEYS.inquiries, []),
    checklistItems: readStorage<ChecklistItem[]>(STORAGE_KEYS.checklist, SEED_CHECKLIST),
  };
}

export function resetStoreToDefaults(): void {
  if (typeof window === 'undefined') return;
  Object.values(STORAGE_KEYS).forEach((key) => {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore storage errors cleanly
    }
  });
}

export function saveMenuItem(item: MenuItem): void {
  const sanitized: MenuItem = {
    id: item.id.slice(0, 128),
    name: item.name.trim().slice(0, 120),
    category: item.category,
    priceEtb: Math.max(0, Number(item.priceEtb) || 0),
    description: item.description.trim().slice(0, 500),
    imageUrl: item.imageUrl.trim().slice(0, 500),
    isBestseller: Boolean(item.isBestseller),
    isAvailable: Boolean(item.isAvailable),
    isSpicy: Boolean(item.isSpicy),
    isVegetarian: Boolean(item.isVegetarian),
    status: item.status,
    sortOrder: Math.max(0, Math.min(10000, Number(item.sortOrder) || 0)),
    needsReview: Boolean(item.needsReview),
    reviewNote: (item.reviewNote || '').trim().slice(0, 300),
  };

  const current = readStorage<MenuItem[]>(STORAGE_KEYS.menuItems, SEED_MENU_ITEMS);
  const exists = current.some((entry) => entry.id === sanitized.id);
  const next = exists
    ? current.map((entry) => (entry.id === sanitized.id ? sanitized : entry))
    : [...current, sanitized];
  writeStorage(STORAGE_KEYS.menuItems, next);
}

export function deleteMenuItem(itemId: string): void {
  const current = readStorage<MenuItem[]>(STORAGE_KEYS.menuItems, SEED_MENU_ITEMS);
  writeStorage(
    STORAGE_KEYS.menuItems,
    current.filter((entry) => entry.id !== itemId)
  );
}

export function saveBranch(branch: Branch): void {
  const sanitized: Branch = {
    id: branch.id.slice(0, 128),
    slug: branch.slug.slice(0, 64),
    name: branch.name.trim().slice(0, 80),
    phone: branch.phone.trim().slice(0, 24),
    address: branch.address.trim().slice(0, 200),
    hours: branch.hours.trim().slice(0, 120),
    mapDirectionsUrl: branch.mapDirectionsUrl.trim().slice(0, 400),
    latitude: Number(branch.latitude) || 9.0,
    longitude: Number(branch.longitude) || 38.75,
    imageUrl: branch.imageUrl.trim().slice(0, 500),
    announcement: branch.announcement.trim().slice(0, 300),
    deliveryNote: branch.deliveryNote.trim().slice(0, 300),
    seoTitle: branch.seoTitle.trim().slice(0, 120),
    seoDescription: branch.seoDescription.trim().slice(0, 220),
  };

  const current = readStorage<Branch[]>(STORAGE_KEYS.branches, SEED_BRANCHES);
  const exists = current.some((entry) => entry.id === sanitized.id);
  const next = exists
    ? current.map((entry) => (entry.id === sanitized.id ? sanitized : entry))
    : [...current, sanitized];
  writeStorage(STORAGE_KEYS.branches, next);
}

export function saveGalleryItem(item: GalleryItem): void {
  const sanitized: GalleryItem = {
    id: item.id.slice(0, 128),
    title: item.title.trim().slice(0, 120),
    category: item.category,
    imageUrl: item.imageUrl.trim().slice(0, 500),
    altText: item.altText.trim().slice(0, 200),
    status: item.status,
    sortOrder: Math.max(0, Math.min(10000, Number(item.sortOrder) || 0)),
  };

  const current = readStorage<GalleryItem[]>(STORAGE_KEYS.galleryItems, SEED_GALLERY_ITEMS);
  const exists = current.some((entry) => entry.id === sanitized.id);
  const next = exists
    ? current.map((entry) => (entry.id === sanitized.id ? sanitized : entry))
    : [...current, sanitized];
  writeStorage(STORAGE_KEYS.galleryItems, next);
}

export function deleteGalleryItem(galleryId: string): void {
  const current = readStorage<GalleryItem[]>(STORAGE_KEYS.galleryItems, SEED_GALLERY_ITEMS);
  writeStorage(
    STORAGE_KEYS.galleryItems,
    current.filter((entry) => entry.id !== galleryId)
  );
}

export function saveSiteConfig(config: SiteConfig): void {
  const sanitized: SiteConfig = {
    heroHeadline: config.heroHeadline.trim().slice(0, 140),
    heroSubheadline: config.heroSubheadline.trim().slice(0, 240),
    primaryCtaLabel: config.primaryCtaLabel.trim().slice(0, 48),
    secondaryCtaLabel: config.secondaryCtaLabel.trim().slice(0, 48),
    promoBannerText: config.promoBannerText.trim().slice(0, 180),
    promoBannerEnabled: Boolean(config.promoBannerEnabled),
    instagramUrl: config.instagramUrl.trim().slice(0, 240),
    tiktokUrl: config.tiktokUrl.trim().slice(0, 240),
    whatsappNumber: config.whatsappNumber.trim().slice(0, 32),
    ga4MeasurementId: config.ga4MeasurementId.trim().slice(0, 40),
    gtmContainerId: config.gtmContainerId.trim().slice(0, 40),
    gscVerificationCode: config.gscVerificationCode.trim().slice(0, 120),
    featuredItemIds: config.featuredItemIds.slice(0, 12),
    sectionOrder: config.sectionOrder.slice(0, 15),
  };

  writeStorage(STORAGE_KEYS.siteConfig, sanitized);
}

export function saveSeoPage(seo: SeoPage): void {
  const sanitized: SeoPage = {
    pageKey: seo.pageKey.slice(0, 64),
    title: seo.title.trim().slice(0, 120),
    metaDescription: seo.metaDescription.trim().slice(0, 220),
    focusKeyword: seo.focusKeyword.trim().slice(0, 100),
    ogImage: seo.ogImage.trim().slice(0, 500),
    canonicalUrl: seo.canonicalUrl.trim().slice(0, 300),
  };

  const current = readStorage<SeoPage[]>(STORAGE_KEYS.seoPages, SEED_SEO_PAGES);
  const exists = current.some((entry) => entry.pageKey === sanitized.pageKey);
  const next = exists
    ? current.map((entry) => (entry.pageKey === sanitized.pageKey ? sanitized : entry))
    : [...current, sanitized];
  writeStorage(STORAGE_KEYS.seoPages, next);
}

export function submitCustomerInquiry(
  inquiry: Omit<Inquiry, 'id' | 'status' | 'createdAt'>
): string {
  const id = `inq_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const entry: Inquiry = {
    id,
    type: inquiry.type,
    customerName: inquiry.customerName.trim().slice(0, 100),
    phone: inquiry.phone.trim().slice(0, 32),
    email: inquiry.email.trim().slice(0, 120),
    branchId: inquiry.branchId.trim().slice(0, 64),
    guestCount: Math.max(0, Math.min(10000, Math.round(Number(inquiry.guestCount) || 0))),
    message: inquiry.message.trim().slice(0, 1200),
    status: 'new',
    createdAt: new Date().toISOString(),
  };

  const current = readStorage<Inquiry[]>(STORAGE_KEYS.inquiries, []);
  writeStorage(STORAGE_KEYS.inquiries, [entry, ...current].slice(0, 100));
  return id;
}

export function updateInquiryStatus(inquiryId: string, status: InquiryStatus): void {
  const current = readStorage<Inquiry[]>(STORAGE_KEYS.inquiries, []);
  writeStorage(
    STORAGE_KEYS.inquiries,
    current.map((entry) => (entry.id === inquiryId ? { ...entry, status } : entry))
  );
}

export function saveChecklistItem(item: ChecklistItem): void {
  const sanitized: ChecklistItem = {
    id: item.id.slice(0, 128),
    label: item.label.trim().slice(0, 200),
    completed: Boolean(item.completed),
    category: item.category,
  };

  const current = readStorage<ChecklistItem[]>(STORAGE_KEYS.checklist, SEED_CHECKLIST);
  const exists = current.some((entry) => entry.id === sanitized.id);
  const next = exists
    ? current.map((entry) => (entry.id === sanitized.id ? sanitized : entry))
    : [...current, sanitized];
  writeStorage(STORAGE_KEYS.checklist, next);
}
