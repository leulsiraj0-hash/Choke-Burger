export type MenuCategory =
  | 'beef'
  | 'chicken'
  | 'sides'
  | 'kids'
  | 'addons'
  | 'hot_drinks'
  | 'cold_drinks'
  | 'mojitos'
  | 'juices'
  | 'milkshakes';

export type MenuFilterTab =
  | 'all'
  | 'burgers'
  | 'chicken'
  | 'beef'
  | 'sides'
  | 'hot_drinks'
  | 'cold_drinks'
  | 'mojitos'
  | 'juices'
  | 'milkshakes'
  | 'kids'
  | 'addons';

export type PublishStatus = 'published' | 'draft';

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  priceEtb: number;
  description: string;
  imageUrl: string;
  isBestseller: boolean;
  isAvailable: boolean;
  isSpicy: boolean;
  isVegetarian: boolean;
  status: PublishStatus;
  sortOrder: number;
  needsReview: boolean;
  reviewNote: string;
  updatedAt?: unknown;
}

export interface Branch {
  id: string;
  slug: string;
  name: string;
  phone: string;
  address: string;
  hours: string;
  mapDirectionsUrl: string;
  latitude: number;
  longitude: number;
  imageUrl: string;
  announcement: string;
  deliveryNote: string;
  seoTitle: string;
  seoDescription: string;
  updatedAt?: unknown;
}

export type GalleryCategory =
  | 'burgers'
  | 'cheese_pulls'
  | 'drinks'
  | 'interiors'
  | 'behind_the_scenes';

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  imageUrl: string;
  altText: string;
  status: PublishStatus;
  sortOrder: number;
  updatedAt?: unknown;
}

export interface SiteConfig {
  heroHeadline: string;
  heroSubheadline: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  promoBannerText: string;
  promoBannerEnabled: boolean;
  instagramUrl: string;
  tiktokUrl: string;
  whatsappNumber: string;
  ga4MeasurementId: string;
  gtmContainerId: string;
  gscVerificationCode: string;
  featuredItemIds: string[];
  sectionOrder: string[];
  updatedAt?: unknown;
}

export interface SeoPage {
  pageKey: string;
  title: string;
  metaDescription: string;
  focusKeyword: string;
  ogImage: string;
  canonicalUrl: string;
  updatedAt?: unknown;
}

export type InquiryType = 'delivery' | 'catering' | 'general';
export type InquiryStatus = 'new' | 'reviewed' | 'completed';

export interface Inquiry {
  id?: string;
  type: InquiryType;
  customerName: string;
  phone: string;
  email: string;
  branchId: string;
  guestCount: number;
  message: string;
  status: InquiryStatus;
  createdAt?: unknown;
}

export type AnalyticsEventType =
  | 'page_view'
  | 'menu_view'
  | 'product_view'
  | 'branch_view'
  | 'phone_click'
  | 'directions_click'
  | 'order_click'
  | 'whatsapp_click'
  | 'inquiry_submit'
  | 'social_click';

export type DeviceType = 'desktop' | 'tablet' | 'mobile';

export interface AnalyticsEvent {
  id?: string;
  eventType: AnalyticsEventType;
  pagePath: string;
  targetId: string;
  branchId: string;
  deviceType: DeviceType;
  createdAt?: unknown;
}

export interface ChecklistItem {
  id: string;
  label: string;
  completed: boolean;
  category: 'launch' | 'seo' | 'maintenance';
  updatedAt?: unknown;
}

export interface OrderCartItem {
  item: MenuItem;
  addons: MenuItem[];
  quantity: number;
}
