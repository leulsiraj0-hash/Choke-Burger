import React, { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  SEED_BRANCHES,
  SEED_GALLERY_ITEMS,
  SEED_MENU_ITEMS,
  SEED_SEO_PAGES,
  SEED_SITE_CONFIG,
} from './data/seedData';
import type {
  Branch,
  GalleryItem,
  MenuFilterTab,
  MenuItem,
  SeoPage,
  SiteConfig,
} from './types/cms';
import {
  checkIsAdminUser,
  loadStorefrontData,
  subscribeAuth,
  testConnection,
} from './services/firebase';
import { applyDynamicSeo } from './services/analytics';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { OrderModal } from './components/OrderModal';
import { FloatingMobileBar } from './components/FloatingMobileBar';
import { HomePage } from './pages/HomePage';
import { MenuPage } from './pages/MenuPage';
import { LocationsPage } from './pages/LocationsPage';
import { BranchDetailPage } from './pages/BranchDetailPage';
import { AboutPage } from './pages/AboutPage';
import { GalleryPage } from './pages/GalleryPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';
import { NotFoundPage } from './pages/NotFoundPage';

function AppShell() {
  const [currentPath, setCurrentPath] = useState<string>(
    () => window.location.pathname || '/'
  );
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isFromCloud, setIsFromCloud] = useState(false);

  const [menuItems, setMenuItems] = useState<MenuItem[]>(SEED_MENU_ITEMS);
  const [branches, setBranches] = useState<Branch[]>(SEED_BRANCHES);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(SEED_GALLERY_ITEMS);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(SEED_SITE_CONFIG);
  const [seoPages, setSeoPages] = useState<SeoPage[]>(SEED_SEO_PAGES);

  const [menuTab, setMenuTab] = useState<MenuFilterTab>('all');
  const [orderModalOpen, setOrderModalOpen] = useState(false);

  const refreshStorefront = useCallback(async (adminFlag = isAdmin) => {
    const data = await loadStorefrontData(adminFlag);
    setMenuItems(data.menuItems);
    setBranches(data.branches);
    setGalleryItems(data.galleryItems);
    setSiteConfig(data.siteConfig);
    setSeoPages(data.seoPages);
    setIsFromCloud(data.isFromCloud);
  }, [isAdmin]);

  // Boot connection check + Auth subscription
  useEffect(() => {
    void testConnection();
    const unsub = subscribeAuth(async (nextUser) => {
      setUser(nextUser);
      const adminStatus = await checkIsAdminUser(nextUser);
      setIsAdmin(adminStatus);
      await refreshStorefront(adminStatus);
    });
    return unsub;
  }, [refreshStorefront]);

  // Browser back/forward navigation support
  useEffect(() => {
    const onPopState = () => setCurrentPath(window.location.pathname || '/');
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Dynamic per-route SEO metadata
  useEffect(() => {
    const cleanPath = currentPath === '/' ? '/' : currentPath.replace(/\/+$/, '');
    let pageKey = 'home';
    if (cleanPath === '/menu') pageKey = 'menu';
    else if (cleanPath === '/locations') pageKey = 'locations';
    else if (cleanPath === '/about') pageKey = 'about';
    else if (cleanPath === '/gallery') pageKey = 'gallery';
    else if (cleanPath === '/contact') pageKey = 'contact';
    else if (cleanPath.startsWith('/locations/')) {
      pageKey = cleanPath.replace('/locations/', '');
    }

    const matchedSeo = seoPages.find((s) => s.pageKey === pageKey);
    if (matchedSeo) {
      applyDynamicSeo(matchedSeo);
    }
  }, [currentPath, seoPages]);

  const navigate = useCallback((path: string) => {
    if (path !== window.location.pathname) {
      window.history.pushState({}, '', path);
      setCurrentPath(path);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const normalizedPath = currentPath === '/' ? '/' : currentPath.replace(/\/+$/, '');

  const renderPage = () => {
    if (normalizedPath === '/') {
      return (
        <HomePage
          siteConfig={siteConfig}
          menuItems={menuItems}
          branches={branches}
          galleryItems={galleryItems}
          onNavigate={navigate}
          onSelectMenuTab={setMenuTab}
          onOpenOrderModal={() => setOrderModalOpen(true)}
        />
      );
    }

    if (normalizedPath === '/menu') {
      return (
        <MenuPage
          menuItems={menuItems}
          activeTab={menuTab}
          onChangeTab={setMenuTab}
          onOpenOrderModal={() => setOrderModalOpen(true)}
        />
      );
    }

    if (normalizedPath === '/locations') {
      return <LocationsPage branches={branches} onNavigate={navigate} />;
    }

    if (normalizedPath.startsWith('/locations/')) {
      const slug = normalizedPath.replace('/locations/', '');
      const matched = branches.find((b) => b.slug === slug);
      if (matched) {
        return (
          <BranchDetailPage
            branch={matched}
            allBranches={branches}
            menuItems={menuItems}
            onNavigate={navigate}
            onOpenOrderModal={() => setOrderModalOpen(true)}
          />
        );
      }
      return <NotFoundPage onNavigate={navigate} />;
    }

    if (normalizedPath === '/about') {
      return <AboutPage branches={branches} onNavigate={navigate} />;
    }

    if (normalizedPath === '/gallery') {
      return <GalleryPage galleryItems={galleryItems} siteConfig={siteConfig} />;
    }

    if (normalizedPath === '/contact') {
      return <ContactPage branches={branches} />;
    }

    if (normalizedPath === '/admin') {
      return (
        <AdminPage
          user={user}
          isAdmin={isAdmin}
          isFromCloud={isFromCloud}
          menuItems={menuItems}
          branches={branches}
          galleryItems={galleryItems}
          siteConfig={siteConfig}
          seoPages={seoPages}
          onRefreshStorefront={() => refreshStorefront(isAdmin)}
          onNavigate={navigate}
        />
      );
    }

    return <NotFoundPage onNavigate={navigate} />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111113]">
      <Header
        currentPath={normalizedPath}
        onNavigate={navigate}
        onOpenOrderModal={() => setOrderModalOpen(true)}
      />

      <main className="flex-1">{renderPage()}</main>

      <Footer
        branches={branches}
        siteConfig={siteConfig}
        onNavigate={navigate}
      />

      <FloatingMobileBar
        primaryPhone={branches[0]?.phone || '0908616163'}
        onOpenOrderModal={() => setOrderModalOpen(true)}
      />

      <OrderModal
        open={orderModalOpen}
        onClose={() => setOrderModalOpen(false)}
        branches={branches}
        siteConfig={siteConfig}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppShell />
    </ErrorBoundary>
  );
}
