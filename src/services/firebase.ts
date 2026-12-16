import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  SEED_BRANCHES,
  SEED_CHECKLIST,
  SEED_GALLERY_ITEMS,
  SEED_MENU_ITEMS,
  SEED_SEO_PAGES,
  SEED_SITE_CONFIG,
} from '../data/seedData';
import type {
  AnalyticsEvent,
  Branch,
  ChecklistItem,
  GalleryItem,
  Inquiry,
  InquiryStatus,
  MenuItem,
  SeoPage,
  SiteConfig,
} from '../types/cms';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const BOOTSTRAPPED_ADMIN_EMAIL = 'leulsiraj0@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
    return false;
  }
}

export function subscribeAuth(cb: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, cb);
}

export async function signInWithGoogle(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const result = await signInWithPopup(auth, provider);
  return result.user;
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}

export async function checkIsAdminUser(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email === BOOTSTRAPPED_ADMIN_EMAIL) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function loadStorefrontData(isAdmin = false): Promise<{
  menuItems: MenuItem[];
  branches: Branch[];
  galleryItems: GalleryItem[];
  siteConfig: SiteConfig;
  seoPages: SeoPage[];
  isFromCloud: boolean;
}> {
  let isFromCloud = false;
  let menuItems = SEED_MENU_ITEMS;
  let branches = SEED_BRANCHES;
  let galleryItems = SEED_GALLERY_ITEMS;
  let siteConfig = SEED_SITE_CONFIG;
  let seoPages = SEED_SEO_PAGES;

  try {
    const menuQuery = isAdmin
      ? query(collection(db, 'menuItems'), limit(200))
      : query(collection(db, 'menuItems'), where('status', '==', 'published'), limit(200));

    const galleryQuery = isAdmin
      ? query(collection(db, 'galleryItems'), limit(100))
      : query(collection(db, 'galleryItems'), where('status', '==', 'published'), limit(100));

    const [menuSnap, branchSnap, gallerySnap, configSnap, seoSnap] = await Promise.all([
      getDocs(menuQuery),
      getDocs(query(collection(db, 'branches'), limit(20))),
      getDocs(galleryQuery),
      getDoc(doc(db, 'siteConfig', 'main')),
      getDocs(query(collection(db, 'seoPages'), limit(30))),
    ]);

    if (!menuSnap.empty) {
      menuItems = menuSnap.docs.map((d) => d.data() as MenuItem);
      isFromCloud = true;
    }
    if (!branchSnap.empty) {
      branches = branchSnap.docs.map((d) => d.data() as Branch);
      isFromCloud = true;
    }
    if (!gallerySnap.empty) {
      galleryItems = gallerySnap.docs.map((d) => d.data() as GalleryItem);
      isFromCloud = true;
    }
    if (configSnap.exists()) {
      siteConfig = configSnap.data() as SiteConfig;
      isFromCloud = true;
    }
    if (!seoSnap.empty) {
      seoPages = seoSnap.docs.map((d) => d.data() as SeoPage);
      isFromCloud = true;
    }
  } catch (error) {
    console.warn('Using bundled storefront catalog while cloud data initializes:', error);
  }

  return { menuItems, branches, galleryItems, siteConfig, seoPages, isFromCloud };
}

export async function syncSeedCatalogToCloud(): Promise<void> {
  try {
    // Write in bounded batches <= 25 operations
    const allOps: Array<() => Promise<void>> = [];

    const chunk = <T,>(arr: T[], size: number): T[][] => {
      const out: T[][] = [];
      for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
      return out;
    };

    for (const part of chunk(SEED_MENU_ITEMS, 20)) {
      allOps.push(async () => {
        const batch = writeBatch(db);
        for (const item of part) {
          batch.set(doc(db, 'menuItems', item.id), {
            ...item,
            updatedAt: serverTimestamp(),
          });
        }
        await batch.commit();
      });
    }

    allOps.push(async () => {
      const batch = writeBatch(db);
      for (const b of SEED_BRANCHES) {
        batch.set(doc(db, 'branches', b.id), { ...b, updatedAt: serverTimestamp() });
      }
      for (const g of SEED_GALLERY_ITEMS) {
        batch.set(doc(db, 'galleryItems', g.id), { ...g, updatedAt: serverTimestamp() });
      }
      batch.set(doc(db, 'siteConfig', 'main'), {
        ...SEED_SITE_CONFIG,
        updatedAt: serverTimestamp(),
      });
      for (const seo of SEED_SEO_PAGES) {
        batch.set(doc(db, 'seoPages', seo.pageKey), { ...seo, updatedAt: serverTimestamp() });
      }
      for (const chk of SEED_CHECKLIST) {
        batch.set(doc(db, 'checklistItems', chk.id), { ...chk, updatedAt: serverTimestamp() });
      }
      await batch.commit();
    });

    for (const run of allOps) {
      await run();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed_sync');
  }
}

export async function saveMenuItem(item: MenuItem): Promise<void> {
  const path = `menuItems/${item.id}`;
  try {
    await setDoc(doc(db, 'menuItems', item.id), {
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
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteMenuItem(itemId: string): Promise<void> {
  const path = `menuItems/${itemId}`;
  try {
    await deleteDoc(doc(db, 'menuItems', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveBranch(branch: Branch): Promise<void> {
  const path = `branches/${branch.id}`;
  try {
    await setDoc(doc(db, 'branches', branch.id), {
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
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveGalleryItem(item: GalleryItem): Promise<void> {
  const path = `galleryItems/${item.id}`;
  try {
    await setDoc(doc(db, 'galleryItems', item.id), {
      id: item.id.slice(0, 128),
      title: item.title.trim().slice(0, 120),
      category: item.category,
      imageUrl: item.imageUrl.trim().slice(0, 500),
      altText: item.altText.trim().slice(0, 200),
      status: item.status,
      sortOrder: Math.max(0, Math.min(10000, Number(item.sortOrder) || 0)),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteGalleryItem(galleryId: string): Promise<void> {
  const path = `galleryItems/${galleryId}`;
  try {
    await deleteDoc(doc(db, 'galleryItems', galleryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveSiteConfig(config: SiteConfig): Promise<void> {
  const path = 'siteConfig/main';
  try {
    await setDoc(doc(db, 'siteConfig', 'main'), {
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
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveSeoPage(seo: SeoPage): Promise<void> {
  const path = `seoPages/${seo.pageKey}`;
  try {
    await setDoc(doc(db, 'seoPages', seo.pageKey), {
      pageKey: seo.pageKey.slice(0, 64),
      title: seo.title.trim().slice(0, 120),
      metaDescription: seo.metaDescription.trim().slice(0, 220),
      focusKeyword: seo.focusKeyword.trim().slice(0, 100),
      ogImage: seo.ogImage.trim().slice(0, 500),
      canonicalUrl: seo.canonicalUrl.trim().slice(0, 300),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function submitCustomerInquiry(
  inquiry: Omit<Inquiry, 'id' | 'status' | 'createdAt'>
): Promise<string> {
  const path = 'inquiries';
  try {
    const docRef = await addDoc(collection(db, path), {
      type: inquiry.type,
      customerName: inquiry.customerName.trim().slice(0, 100),
      phone: inquiry.phone.trim().slice(0, 32),
      email: inquiry.email.trim().slice(0, 120),
      branchId: inquiry.branchId.trim().slice(0, 64),
      guestCount: Math.max(0, Math.min(10000, Math.round(Number(inquiry.guestCount) || 0))),
      message: inquiry.message.trim().slice(0, 1200),
      status: 'new',
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAdminDashboardData(): Promise<{
  inquiries: Inquiry[];
  analyticsEvents: AnalyticsEvent[];
  checklistItems: ChecklistItem[];
}> {
  try {
    const [inqSnap, evtSnap, chkSnap] = await Promise.all([
      getDocs(query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'), limit(100))),
      getDocs(query(collection(db, 'analyticsEvents'), orderBy('createdAt', 'desc'), limit(300))),
      getDocs(query(collection(db, 'checklistItems'), limit(50))),
    ]);

    return {
      inquiries: inqSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Inquiry, 'id'>) })),
      analyticsEvents: evtSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<AnalyticsEvent, 'id'>),
      })),
      checklistItems: chkSnap.empty
        ? SEED_CHECKLIST
        : chkSnap.docs.map((d) => d.data() as ChecklistItem),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin_dashboard');
  }
}

export async function updateInquiryStatus(
  inquiryId: string,
  status: InquiryStatus
): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    await updateDoc(doc(db, 'inquiries', inquiryId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveChecklistItem(item: ChecklistItem): Promise<void> {
  const path = `checklistItems/${item.id}`;
  try {
    await setDoc(doc(db, 'checklistItems', item.id), {
      id: item.id.slice(0, 128),
      label: item.label.trim().slice(0, 200),
      completed: Boolean(item.completed),
      category: item.category,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function recordAnalyticsEvent(
  event: Omit<AnalyticsEvent, 'id' | 'createdAt'>
): Promise<void> {
  try {
    await addDoc(collection(db, 'analyticsEvents'), {
      eventType: event.eventType,
      pagePath: event.pagePath.slice(0, 120),
      targetId: event.targetId.slice(0, 120),
      branchId: event.branchId.slice(0, 64),
      deviceType: event.deviceType,
      createdAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking analytics logging
  }
}
