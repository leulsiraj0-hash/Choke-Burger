import type {
  AnalyticsEvent,
  InquiryType,
  MenuCategory,
  MenuFilterTab,
  MenuItem,
} from '../types/cms';

export const CATEGORY_LABELS: Record<MenuCategory, string> = {
  beef: 'Beef Burgers',
  chicken: 'Chicken & Specials',
  sides: 'Sides & Snacks',
  kids: 'Special Kids Package',
  addons: 'Extra Add-Ons',
  hot_drinks: 'Hot Drinks',
  cold_drinks: 'Cold Drinks',
  mojitos: 'Mojitos',
  juices: 'Fresh Juices',
  milkshakes: 'Milkshakes',
};

export const FILTER_TAB_LABELS: Record<MenuFilterTab, string> = {
  all: 'All Menu',
  burgers: 'Burgers',
  chicken: 'Chicken',
  beef: 'Beef',
  sides: 'Sides',
  hot_drinks: 'Hot Drinks',
  cold_drinks: 'Cold Drinks',
  mojitos: 'Mojitos',
  juices: 'Juices',
  milkshakes: 'Milkshakes',
  kids: 'Kids Package',
  addons: 'Add-Ons',
};

export function formatEtb(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `${safe.toLocaleString('en-US')} ETB`;
}

export function filterMenuItems(
  items: MenuItem[],
  options: {
    tab?: MenuFilterTab;
    search?: string;
    onlyAvailable?: boolean;
    includeDrafts?: boolean;
    onlyNeedsReview?: boolean;
  }
): MenuItem[] {
  const {
    tab = 'all',
    search = '',
    onlyAvailable = false,
    includeDrafts = false,
    onlyNeedsReview = false,
  } = options;

  const q = search.trim().toLowerCase();

  return items
    .filter((item) => {
      if (!includeDrafts && item.status !== 'published') return false;
      if (onlyAvailable && !item.isAvailable) return false;
      if (onlyNeedsReview && !item.needsReview) return false;

      if (tab === 'burgers') {
        const isBurgerCategory =
          item.category === 'beef' ||
          item.category === 'chicken' ||
          item.category === 'kids';
        // Exclude sides like French Fries from "Burgers" tab unless they have "Burger" in name
        if (!isBurgerCategory) return false;
        if (item.category === 'chicken' && !item.name.toLowerCase().includes('burger') && !item.name.toLowerCase().includes('choke')) {
          return false;
        }
      } else if (tab !== 'all') {
        if (tab === 'sides') {
          const isSideOrOtherSnack =
            item.category === 'sides' ||
            item.name.toLowerCase().includes('nugget');
          if (!isSideOrOtherSnack) return false;
        } else if (item.category !== tab) {
          return false;
        }
      }

      if (q) {
        const haystack = `${item.name} ${item.description} ${CATEGORY_LABELS[item.category]}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    })
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function calculateOrderLineTotal(
  basePriceEtb: number,
  addons: Array<{ priceEtb: number }>,
  quantity: number
): number {
  const safeQty = Math.max(1, Math.floor(quantity));
  const addonsSum = addons.reduce((acc, a) => acc + Math.max(0, a.priceEtb), 0);
  return (Math.max(0, basePriceEtb) + addonsSum) * safeQty;
}

export interface PaginatedResult<T> {
  items: T[];
  currentPage: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
  totalItems: number;
}

export function paginateItems<T>(
  items: T[],
  requestedPage: number,
  pageSize = 4
): PaginatedResult<T> {
  const safePageSize = Math.max(1, Math.floor(pageSize));
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const currentPage = Math.min(
    Math.max(1, Number.isFinite(requestedPage) ? Math.floor(requestedPage) : 1),
    totalPages
  );
  const startOffset = (currentPage - 1) * safePageSize;
  const pageItems = items.slice(startOffset, startOffset + safePageSize);
  return {
    items: pageItems,
    currentPage,
    totalPages,
    startIndex: totalItems === 0 ? 0 : startOffset + 1,
    endIndex: startOffset + pageItems.length,
    totalItems,
  };
}

export function getPaginationPages(
  currentPage: number,
  totalPages: number
): Array<number | 'ellipsis'> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages: Array<number | 'ellipsis'> = [1];
  const left = Math.max(2, currentPage - 1);
  const right = Math.min(totalPages - 1, currentPage + 1);

  if (left > 2) pages.push('ellipsis');
  for (let p = left; p <= right; p += 1) {
    pages.push(p);
  }
  if (right < totalPages - 1) pages.push('ellipsis');
  pages.push(totalPages);
  return pages;
}

export interface InquiryValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateInquiryInput(input: {
  type: InquiryType;
  customerName: string;
  phone: string;
  email: string;
  branchId: string;
  guestCount: number;
  message: string;
}): InquiryValidationResult {
  const errors: Record<string, string> = {};
  const name = input.customerName.trim();
  const phone = input.phone.trim();
  const email = input.email.trim();
  const message = input.message.trim();

  if (name.length < 2 || name.length > 100) {
    errors.customerName = 'Please enter your name (2 to 100 characters).';
  }
  const phoneDigits = phone.replace(/\D/g, '');
  if (phoneDigits.length < 9 || phone.length > 32) {
    errors.phone = 'Please enter a valid Ethiopian or international phone number.';
  }
  if (email && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120)) {
    errors.email = 'Please enter a valid email address or leave it blank.';
  }
  if (input.type === 'catering' && (!Number.isFinite(input.guestCount) || input.guestCount < 5)) {
    errors.guestCount = 'Catering inquiries require at least 5 guests.';
  }
  if (message.length < 3 || message.length > 1200) {
    errors.message = 'Please include a short note about your order or inquiry.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface AnalyticsSummary {
  totalEvents: number;
  pageViews: number;
  menuViews: number;
  ctaClicks: number;
  phoneClicks: number;
  directionsClicks: number;
  whatsappClicks: number;
  inquirySubmissions: number;
  conversionRatePct: number;
  topPages: Array<{ pagePath: string; count: number }>;
  topProducts: Array<{ targetId: string; count: number }>;
  topBranches: Array<{ branchId: string; count: number }>;
  deviceBreakdown: { desktop: number; tablet: number; mobile: number };
}

export function summarizeAnalyticsEvents(events: AnalyticsEvent[]): AnalyticsSummary {
  const pageCounts = new Map<string, number>();
  const productCounts = new Map<string, number>();
  const branchCounts = new Map<string, number>();
  const deviceBreakdown = { desktop: 0, tablet: 0, mobile: 0 };

  let pageViews = 0;
  let menuViews = 0;
  let phoneClicks = 0;
  let directionsClicks = 0;
  let orderClicks = 0;
  let whatsappClicks = 0;
  let inquirySubmissions = 0;

  for (const ev of events) {
    deviceBreakdown[ev.deviceType] = (deviceBreakdown[ev.deviceType] ?? 0) + 1;

    if (ev.pagePath) {
      pageCounts.set(ev.pagePath, (pageCounts.get(ev.pagePath) ?? 0) + 1);
    }

    if (ev.branchId) {
      branchCounts.set(ev.branchId, (branchCounts.get(ev.branchId) ?? 0) + 1);
    }

    switch (ev.eventType) {
      case 'page_view':
        pageViews += 1;
        break;
      case 'menu_view':
        menuViews += 1;
        break;
      case 'product_view':
        if (ev.targetId) {
          productCounts.set(ev.targetId, (productCounts.get(ev.targetId) ?? 0) + 1);
        }
        break;
      case 'phone_click':
        phoneClicks += 1;
        break;
      case 'directions_click':
        directionsClicks += 1;
        break;
      case 'order_click':
        orderClicks += 1;
        break;
      case 'whatsapp_click':
        whatsappClicks += 1;
        break;
      case 'inquiry_submit':
        inquirySubmissions += 1;
        break;
      default:
        break;
    }
  }

  const ctaClicks = phoneClicks + directionsClicks + orderClicks + whatsappClicks + inquirySubmissions;
  const totalSessionsProxy = Math.max(pageViews, 1);
  const conversionRatePct = pageViews === 0 ? 0 : Number(((ctaClicks / totalSessionsProxy) * 100).toFixed(1));

  const topPages = Array.from(pageCounts.entries())
    .map(([pagePath, count]) => ({ pagePath, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const topProducts = Array.from(productCounts.entries())
    .map(([targetId, count]) => ({ targetId, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const topBranches = Array.from(branchCounts.entries())
    .map(([branchId, count]) => ({ branchId, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);

  return {
    totalEvents: events.length,
    pageViews,
    menuViews,
    ctaClicks,
    phoneClicks,
    directionsClicks,
    whatsappClicks,
    inquirySubmissions,
    conversionRatePct,
    topPages,
    topProducts,
    topBranches,
    deviceBreakdown,
  };
}
