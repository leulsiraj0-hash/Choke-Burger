import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  CloudUpload,
  ExternalLink,
  Globe,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogIn,
  LogOut,
  MapPin,
  Plus,
  Search,
  ShieldAlert,
  Trash2,
  Utensils,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  Branch,
  ChecklistItem,
  GalleryCategory,
  GalleryItem,
  Inquiry,
  InquiryStatus,
  MenuCategory,
  MenuItem,
  SeoPage,
  SiteConfig,
} from '../types/cms';
import {
  IMG_BRANCH_INTERIOR,
  IMG_CHEESE_PULL,
  IMG_CHICKEN_BURGER,
  IMG_COFFEE_FRIES,
  IMG_DRINKS,
  IMG_TRIPLE_BURGER,
  SEED_CHECKLIST,
} from '../data/seedData';
import {
  CATEGORY_LABELS,
  filterMenuItems,
  formatEtb,
} from '../utils/menuLogic';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  deleteGalleryItem,
  deleteMenuItem,
  fetchAdminDashboardData,
  saveBranch,
  saveChecklistItem,
  saveGalleryItem,
  saveMenuItem,
  saveSeoPage,
  saveSiteConfig,
  signInWithGoogle,
  signOutAdmin,
  syncSeedCatalogToCloud,
  updateInquiryStatus,
} from '../services/firebase';
import { AdminGuidePanel } from '../components/AdminGuidePanel';
import { FoodImage } from '../components/FoodImage';

type AdminTab =
  | 'guide'
  | 'menu'
  | 'branches'
  | 'homepage'
  | 'gallery'
  | 'seo'
  | 'inquiries'
  | 'checklist';

interface AdminPageProps {
  user: User | null;
  isAdmin: boolean;
  isFromCloud: boolean;
  menuItems: MenuItem[];
  branches: Branch[];
  galleryItems: GalleryItem[];
  siteConfig: SiteConfig;
  seoPages: SeoPage[];
  onRefreshStorefront: () => Promise<void>;
  onNavigate: (path: string) => void;
}

const IMAGE_PRESETS = [
  { label: 'Triple Beef Smash', url: IMG_TRIPLE_BURGER },
  { label: 'Spicy Chicken Burger', url: IMG_CHICKEN_BURGER },
  { label: 'Coffee & Fries', url: IMG_COFFEE_FRIES },
  { label: 'Cheese Pull', url: IMG_CHEESE_PULL },
  { label: 'Mojitos & Shakes', url: IMG_DRINKS },
  { label: 'Branch Interior', url: IMG_BRANCH_INTERIOR },
];

export const AdminPage: React.FC<AdminPageProps> = ({
  user,
  isAdmin,
  isFromCloud,
  menuItems,
  branches,
  galleryItems,
  siteConfig,
  seoPages,
  onRefreshStorefront,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('menu');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Admin-only cloud data
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [checklist, setChecklist] = useState<ChecklistItem[]>(SEED_CHECKLIST);

  // Menu Manager states
  const [menuSearch, setMenuSearch] = useState('');
  const [menuReviewOnly, setMenuReviewOnly] = useState(false);
  const [editingMenu, setEditingMenu] = useState<MenuItem | null>(null);
  const [menuFormError, setMenuFormError] = useState<string | null>(null);
  const [confirmDeleteMenu, setConfirmDeleteMenu] = useState<MenuItem | null>(null);

  // Branch Manager state
  const [editingBranch, setEditingBranch] = useState<Branch>(branches[0]);

  // Homepage Manager state
  const [draftConfig, setDraftConfig] = useState<SiteConfig>(siteConfig);

  // Gallery Manager states
  const [editingGallery, setEditingGallery] = useState<GalleryItem | null>(null);
  const [confirmDeleteGallery, setConfirmDeleteGallery] = useState<GalleryItem | null>(null);

  // SEO Manager state
  const [selectedSeoKey, setSelectedSeoKey] = useState<string>(seoPages[0]?.pageKey || 'home');
  const [draftSeo, setDraftSeo] = useState<SeoPage>(
    seoPages[0] || {
      pageKey: 'home',
      title: '',
      metaDescription: '',
      focusKeyword: '',
      ogImage: IMG_TRIPLE_BURGER,
      canonicalUrl: '/',
    }
  );

  useEffect(() => {
    setDraftConfig(siteConfig);
  }, [siteConfig]);

  useEffect(() => {
    const found = seoPages.find((p) => p.pageKey === selectedSeoKey);
    if (found) setDraftSeo(found);
  }, [selectedSeoKey, seoPages]);

  useEffect(() => {
    if (!branches.some((b) => b.id === editingBranch?.id) && branches[0]) {
      setEditingBranch(branches[0]);
    }
  }, [branches, editingBranch?.id]);

  useEffect(() => {
    if (!isAdmin) return;
    void (async () => {
      try {
        const data = await fetchAdminDashboardData();
        setInquiries(data.inquiries);
        setChecklist(data.checklistItems);
      } catch (err) {
        console.warn('Could not load admin inbox yet:', err);
      }
    })();
  }, [isAdmin]);

  const notify = (msg: string) => {
    setErrorNotice(null);
    setStatusNotice(msg);
  };

  const fail = (msg: string) => {
    setStatusNotice(null);
    setErrorNotice(msg);
  };

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch {
      fail('Google sign-in was cancelled or blocked.');
    }
  };

  const handleSyncSeed = async () => {
    if (!isAdmin) return;
    setBusy(true);
    try {
      await syncSeedCatalogToCloud();
      await onRefreshStorefront();
      notify('Full CHOKE BURGER menu, 4 branches, gallery, and SEO pages synced to Firestore.');
    } catch {
      fail('Failed to sync initial catalog. Verify admin sign-in permissions.');
    } finally {
      setBusy(false);
    }
  };

  const flaggedReviewCount = useMemo(
    () => menuItems.filter((m) => m.needsReview).length,
    [menuItems]
  );

  const visibleAdminMenu = useMemo(
    () =>
      filterMenuItems(menuItems, {
        tab: 'all',
        search: menuSearch,
        includeDrafts: true,
        onlyNeedsReview: menuReviewOnly,
      }),
    [menuItems, menuSearch, menuReviewOnly]
  );

  const handleSaveMenu = async (statusOverride?: 'published' | 'draft') => {
    if (!editingMenu) return;
    if (!isAdmin) {
      fail('Sign in with your administrator Google account to save changes.');
      return;
    }
    if (editingMenu.name.trim().length < 2) {
      setMenuFormError('Product name must be at least 2 characters.');
      return;
    }
    if (!Number.isFinite(editingMenu.priceEtb) || editingMenu.priceEtb < 0) {
      setMenuFormError('Price must be 0 ETB or higher.');
      return;
    }
    setMenuFormError(null);
    setBusy(true);
    try {
      const payload: MenuItem = {
        ...editingMenu,
        status: statusOverride ?? editingMenu.status,
      };
      await saveMenuItem(payload);
      await onRefreshStorefront();
      setEditingMenu(null);
      notify(`Saved "${payload.name}" (${payload.status}).`);
    } catch {
      fail('Could not save menu item. Please check fields and permissions.');
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmDeleteMenu = async () => {
    if (!confirmDeleteMenu || !isAdmin) return;
    setBusy(true);
    try {
      await deleteMenuItem(confirmDeleteMenu.id);
      await onRefreshStorefront();
      notify(`Deleted "${confirmDeleteMenu.name}".`);
      setConfirmDeleteMenu(null);
    } catch {
      fail('Could not delete menu item.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      fail('Sign in as administrator to save branch changes.');
      return;
    }
    setBusy(true);
    try {
      await saveBranch(editingBranch);
      await onRefreshStorefront();
      notify(`Updated ${editingBranch.name} branch details.`);
    } catch {
      fail('Could not update branch. Ensure all required fields are filled.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveHomepage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      fail('Sign in as administrator to publish homepage changes.');
      return;
    }
    setBusy(true);
    try {
      await saveSiteConfig(draftConfig);
      await onRefreshStorefront();
      notify('Homepage content updated.');
    } catch {
      fail('Could not save homepage settings.');
    } finally {
      setBusy(false);
    }
  };

  const moveSection = (index: number, delta: -1 | 1) => {
    const next = [...draftConfig.sectionOrder];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    const [removed] = next.splice(index, 1);
    next.splice(target, 0, removed);
    setDraftConfig({ ...draftConfig, sectionOrder: next });
  };

  const handleSaveGallery = async (statusOverride?: 'published' | 'draft') => {
    if (!editingGallery || !isAdmin) return;
    setBusy(true);
    try {
      const payload: GalleryItem = {
        ...editingGallery,
        status: statusOverride ?? editingGallery.status,
      };
      await saveGalleryItem(payload);
      await onRefreshStorefront();
      setEditingGallery(null);
      notify(`Saved gallery photo "${payload.title}".`);
    } catch {
      fail('Could not save gallery item.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteGallery = async () => {
    if (!confirmDeleteGallery || !isAdmin) return;
    setBusy(true);
    try {
      await deleteGalleryItem(confirmDeleteGallery.id);
      await onRefreshStorefront();
      notify(`Deleted gallery photo "${confirmDeleteGallery.title}".`);
      setConfirmDeleteGallery(null);
    } catch {
      fail('Could not delete gallery photo.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    setBusy(true);
    try {
      await saveSeoPage(draftSeo);
      await onRefreshStorefront();
      notify(`Saved SEO metadata for "${draftSeo.pageKey}".`);
    } catch {
      fail('Could not save SEO page settings.');
    } finally {
      setBusy(false);
    }
  };

  const handleInquiryStatus = async (inquiryId: string, status: InquiryStatus) => {
    if (!isAdmin) return;
    try {
      await updateInquiryStatus(inquiryId, status);
      setInquiries((prev) =>
        prev.map((item) => (item.id === inquiryId ? { ...item, status } : item))
      );
      notify(`Marked inquiry as ${status}.`);
    } catch {
      fail('Could not update inquiry status.');
    }
  };

  const handleToggleChecklist = async (item: ChecklistItem) => {
    const updated = { ...item, completed: !item.completed };
    setChecklist((prev) => prev.map((c) => (c.id === item.id ? updated : c)));
    if (isAdmin) {
      try {
        await saveChecklistItem(updated);
      } catch {
        fail('Could not persist checklist toggle.');
      }
    }
  };

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'menu', label: 'Menu Manager', icon: Utensils },
    { id: 'branches', label: 'Branches', icon: MapPin },
    { id: 'homepage', label: 'Homepage', icon: LayoutDashboard },
    { id: 'gallery', label: 'Gallery', icon: ImageIcon },
    { id: 'seo', label: 'SEO Manager', icon: Globe },
    { id: 'inquiries', label: 'Inquiries', icon: Inbox },
    { id: 'checklist', label: 'Checklist', icon: ClipboardCheck },
    { id: 'guide', label: 'How-To Guide', icon: BookOpen },
  ];

  return (
    <div className="bg-[#F7F7F8] min-h-screen pb-20">
      {/* Admin Top Header */}
      <section className="bg-[#111113] text-[#F7F7F8] py-8 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#FBB019]">
              CHOKE BURGER · Business Content Manager
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1">
              Storefront &amp; Branch Admin Dashboard
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!isAdmin ? (
              <button
                type="button"
                onClick={handleSignIn}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E51919] hover:bg-[#C41414] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>Sign In with Google Admin</span>
              </button>
            ) : (
              <>
                {!isFromCloud && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleSyncSeed}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FBB019] text-[#111113] hover:bg-[#fbbf24] text-xs font-bold transition-colors cursor-pointer"
                  >
                    <CloudUpload className="w-4 h-4" aria-hidden="true" />
                    <span>Publish Initial Menu &amp; Branches to Cloud</span>
                  </button>
                )}
                <span className="text-xs text-white/75 font-medium">
                  Signed in: <strong className="text-white">{user?.email}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => void signOutAdmin()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Role Gate Notice */}
        {!isAdmin && (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-sm text-amber-950">
                <p className="font-bold">Read-Only Preview · Administrator Sign-In Required for Edits</p>
                <p className="text-xs text-amber-900 mt-1">
                  Sign in with Google ({BOOTSTRAPPED_ADMIN_EMAIL} or an authorized admin) to publish menu edits, branch updates, gallery photos, and view customer inquiries. You can read the How-To Guide and inspect menus below right now.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleSignIn}
              className="px-4 py-2.5 rounded-xl bg-[#111113] text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In Now
            </button>
          </div>
        )}

        {statusNotice && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-semibold text-emerald-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <span>{statusNotice}</span>
          </div>
        )}

        {errorNotice && (
          <div role="alert" className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm font-semibold text-rose-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0" aria-hidden="true" />
            <span>{errorNotice}</span>
          </div>
        )}

        {/* Admin Area Navigation Tabs */}
        <div role="tablist" aria-label="Admin Management Areas" className="flex items-center gap-2 overflow-x-auto pb-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#111113] text-white'
                    : 'bg-white text-[#111113]/75 border border-black/10 hover:border-[#E51919]'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: HOW-TO GUIDE */}
        {activeTab === 'guide' && <AdminGuidePanel />}

        {/* TAB 2: MENU MANAGER */}
        {activeTab === 'menu' && (
          <div className="space-y-6">
            {/* Review Queue Callout */}
            {flaggedReviewCount > 0 && (
              <div className="rounded-2xl bg-white border border-amber-300 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-[#E51919] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h2 className="font-display font-bold text-base text-[#111113]">
                      {flaggedReviewCount} Menu Items Flagged for Spelling / Price Confirmation
                    </h2>
                    <p className="text-xs text-[#111113]/70 mt-0.5">
                      Items from the source menu photographs (such as "Balck Tea", "Esprise", "Lewuz Tea", and "English Coke") are flagged so you can verify spelling before changing anything.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMenuReviewOnly((prev) => !prev)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                    menuReviewOnly
                      ? 'bg-[#111113] text-white'
                      : 'bg-[#E51919] text-white hover:bg-[#C41414]'
                  }`}
                >
                  {menuReviewOnly ? 'Show All Items' : 'Review Flagged Items'}
                </button>
              </div>
            )}

            {/* Menu Toolbar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-black/45 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  type="search"
                  value={menuSearch}
                  onChange={(e) => setMenuSearch(e.target.value)}
                  placeholder="Search menu items to edit..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-black/15 text-sm"
                />
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/menu')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-black/15 text-xs font-bold text-[#111113] hover:border-black cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Preview Storefront Menu</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setEditingMenu({
                      id: `item-${Date.now()}`,
                      name: '',
                      category: 'beef',
                      priceEtb: 595,
                      description: '',
                      imageUrl: IMG_TRIPLE_BURGER,
                      isBestseller: false,
                      isAvailable: true,
                      isSpicy: false,
                      isVegetarian: false,
                      status: 'draft',
                      sortOrder: menuItems.length + 1,
                      needsReview: false,
                      reviewNote: '',
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#E51919] hover:bg-[#C41414] text-white text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Add Menu Item</span>
                </button>
              </div>
            </div>

            {/* Menu Table */}
            <div className="rounded-2xl bg-white border border-black/10 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F7F7F8] border-b border-black/10 text-xs uppercase text-[#111113]/65">
                    <tr>
                      <th className="px-4 py-3 font-bold">Order</th>
                      <th className="px-4 py-3 font-bold">Product</th>
                      <th className="px-4 py-3 font-bold">Category</th>
                      <th className="px-4 py-3 font-bold">Price</th>
                      <th className="px-4 py-3 font-bold">Status</th>
                      <th className="px-4 py-3 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5">
                    {visibleAdminMenu.map((item) => (
                      <tr key={item.id} className="hover:bg-[#F7F7F8]/60">
                        <td className="px-4 py-3 font-mono text-xs text-black/60 tabular-nums">
                          #{item.sortOrder}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-[#111113]">{item.name}</div>
                          {item.needsReview && (
                            <div className="text-xs text-[#E51919] font-medium mt-0.5">
                              Review needed: {item.reviewNote}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-black/70">
                          {CATEGORY_LABELS[item.category]}
                        </td>
                        <td className="px-4 py-3 font-mono font-bold tabular-nums">
                          {formatEtb(item.priceEtb)}
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <span className={item.status === 'published' ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}>
                            {item.status === 'published' ? 'Published' : 'Draft'}
                          </span>
                          <span className="text-black/35 mx-1.5">·</span>
                          <span className={item.isAvailable ? 'text-black/70' : 'text-[#E11D48] font-semibold'}>
                            {item.isAvailable ? 'In Stock' : 'Sold Out'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setMenuFormError(null);
                              setEditingMenu(item);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#F7F7F8] border border-black/10 hover:border-black text-xs font-bold cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteMenu(item)}
                            aria-label={`Delete ${item.name}`}
                            className="p-1.5 rounded-lg text-black/50 hover:text-[#E11D48] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: BRANCH MANAGER */}
        {activeTab === 'branches' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 space-y-2">
              {branches.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setEditingBranch(b)}
                  className={`w-full p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                    editingBranch.id === b.id
                      ? 'bg-[#111113] text-white border-[#111113]'
                      : 'bg-white text-[#111113] border-black/10 hover:border-[#E51919]'
                  }`}
                >
                  <div className="font-display font-bold text-base">{b.name} Branch</div>
                  <div className="font-mono text-xs opacity-75 mt-0.5 tabular-nums">{b.phone}</div>
                </button>
              ))}
            </div>

            <form
              onSubmit={handleSaveBranch}
              className="lg:col-span-8 rounded-2xl bg-white border border-black/10 p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold">
                  Edit {editingBranch.name} Branch
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate(`/locations/${editingBranch.slug}`)}
                  className="text-xs font-bold text-[#E51919] hover:underline cursor-pointer"
                >
                  Preview Branch Page →
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1">Phone Number</label>
                  <input
                    type="text"
                    required
                    value={editingBranch.phone}
                    onChange={(e) => setEditingBranch({ ...editingBranch, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#F7F7F8] border border-black/15 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Opening Hours</label>
                  <input
                    type="text"
                    required
                    value={editingBranch.hours}
                    onChange={(e) => setEditingBranch({ ...editingBranch, hours: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#F7F7F8] border border-black/15 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Street Address / Landmark</label>
                <input
                  type="text"
                  required
                  value={editingBranch.address}
                  onChange={(e) => setEditingBranch({ ...editingBranch, address: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#F7F7F8] border border-black/15 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1">Map Latitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={editingBranch.latitude}
                    onChange={(e) =>
                      setEditingBranch({ ...editingBranch, latitude: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#F7F7F8] border border-black/15 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Map Longitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={editingBranch.longitude}
                    onChange={(e) =>
                      setEditingBranch({ ...editingBranch, longitude: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#F7F7F8] border border-black/15 text-sm font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Google Maps Directions URL</label>
                <input
                  type="url"
                  value={editingBranch.mapDirectionsUrl}
                  onChange={(e) =>
                    setEditingBranch({ ...editingBranch, mapDirectionsUrl: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#F7F7F8] border border-black/15 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Branch Announcement</label>
                <textarea
                  rows={2}
                  value={editingBranch.announcement}
                  onChange={(e) =>
                    setEditingBranch({ ...editingBranch, announcement: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#F7F7F8] border border-black/15 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Delivery / Pickup Note</label>
                <input
                  type="text"
                  value={editingBranch.deliveryNote}
                  onChange={(e) =>
                    setEditingBranch({ ...editingBranch, deliveryNote: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#F7F7F8] border border-black/15 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={busy || !isAdmin}
                className="px-6 py-3 rounded-xl bg-[#E51919] hover:bg-[#C41414] text-white font-bold text-sm cursor-pointer disabled:opacity-40"
              >
                Save Branch Changes
              </button>
            </form>
          </div>
        )}

        {/* TAB 4: HOMEPAGE MANAGER */}
        {activeTab === 'homepage' && (
          <form onSubmit={handleSaveHomepage} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 rounded-2xl bg-white border border-black/10 p-6 space-y-4">
              <h2 className="font-display text-xl font-bold">Hero &amp; Promotional Content</h2>
              <div>
                <label className="block text-xs font-bold mb-1">Main Hero Headline</label>
                <input
                  type="text"
                  value={draftConfig.heroHeadline}
                  onChange={(e) => setDraftConfig({ ...draftConfig, heroHeadline: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg bg-[#F7F7F8] border border-black/15 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Supporting Subheadline</label>
                <input
                  type="text"
                  value={draftConfig.heroSubheadline}
                  onChange={(e) =>
                    setDraftConfig({ ...draftConfig, heroSubheadline: e.target.value })
                  }
                  className="w-full px-3 py-2.5 rounded-lg bg-[#F7F7F8] border border-black/15 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1">Primary CTA Button</label>
                  <input
                    type="text"
                    value={draftConfig.primaryCtaLabel}
                    onChange={(e) =>
                      setDraftConfig({ ...draftConfig, primaryCtaLabel: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#F7F7F8] border border-black/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Secondary CTA Button</label>
                  <input
                    type="text"
                    value={draftConfig.secondaryCtaLabel}
                    onChange={(e) =>
                      setDraftConfig({ ...draftConfig, secondaryCtaLabel: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#F7F7F8] border border-black/15 text-sm"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-black/10 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Instagram URL</label>
                  <input
                    type="url"
                    value={draftConfig.instagramUrl}
                    onChange={(e) =>
                      setDraftConfig({ ...draftConfig, instagramUrl: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#F7F7F8] border border-black/15 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">TikTok URL</label>
                  <input
                    type="url"
                    value={draftConfig.tiktokUrl}
                    onChange={(e) =>
                      setDraftConfig({ ...draftConfig, tiktokUrl: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#F7F7F8] border border-black/15 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">WhatsApp Business #</label>
                  <input
                    type="text"
                    placeholder="251908616163"
                    value={draftConfig.whatsappNumber}
                    onChange={(e) =>
                      setDraftConfig({ ...draftConfig, whatsappNumber: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#F7F7F8] border border-black/15 text-xs font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy || !isAdmin}
                className="px-6 py-3 rounded-xl bg-[#E51919] hover:bg-[#C41414] text-white font-bold text-sm cursor-pointer disabled:opacity-40"
              >
                Save Homepage Settings
              </button>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-2xl bg-white border border-black/10 p-6 space-y-3">
                <h3 className="font-display text-base font-bold">Reorder Homepage Sections</h3>
                <p className="text-xs text-black/60">
                  Move sections up or down, then click Save Homepage Settings.
                </p>
                <div className="space-y-1.5">
                  {draftConfig.sectionOrder.map((sec, idx) => (
                    <div
                      key={sec}
                      className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#F7F7F8] border border-black/5 text-xs font-semibold"
                    >
                      <span className="capitalize">{sec.replace('-', ' ')}</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveSection(idx, -1)}
                          aria-label={`Move ${sec} up`}
                          className="p-1 hover:bg-black/10 rounded cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSection(idx, 1)}
                          aria-label={`Move ${sec} down`}
                          className="p-1 hover:bg-black/10 rounded cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </form>
        )}

        {/* TAB 5: GALLERY MANAGER */}
        {activeTab === 'gallery' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">Gallery Photos</h2>
              <button
                type="button"
                onClick={() =>
                  setEditingGallery({
                    id: `gal-${Date.now()}`,
                    title: '',
                    category: 'burgers',
                    imageUrl: IMG_TRIPLE_BURGER,
                    altText: '',
                    status: 'draft',
                    sortOrder: galleryItems.length + 1,
                  })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#E51919] text-white text-xs font-bold cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add Photo</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {galleryItems.map((photo) => (
                <div
                  key={photo.id}
                  className="rounded-2xl bg-white border border-black/10 overflow-hidden flex flex-col justify-between"
                >
                  <div className="aspect-[4/3] bg-[#18181B]">
                    <FoodImage
                      src={photo.imageUrl}
                      alt={photo.altText || photo.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-display font-bold text-sm">{photo.title}</div>
                      <div className="text-xs text-black/60">
                        {photo.status === 'published' ? 'Published' : 'Draft'} · {photo.category}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setEditingGallery(photo)}
                        className="px-3 py-1.5 rounded-lg bg-[#F7F7F8] border border-black/10 text-xs font-bold cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteGallery(photo)}
                        aria-label={`Delete ${photo.title}`}
                        className="p-1.5 text-black/50 hover:text-[#E11D48] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: SEO MANAGER */}
        {activeTab === 'seo' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 space-y-2">
              {seoPages.map((seo) => (
                <button
                  key={seo.pageKey}
                  type="button"
                  onClick={() => setSelectedSeoKey(seo.pageKey)}
                  className={`w-full px-4 py-3 rounded-xl border text-left text-xs font-bold transition-colors cursor-pointer ${
                    selectedSeoKey === seo.pageKey
                      ? 'bg-[#111113] text-white border-[#111113]'
                      : 'bg-white text-[#111113] border-black/10 hover:border-[#E51919]'
                  }`}
                >
                  <span className="uppercase">{seo.pageKey}</span>
                  <div className="font-normal opacity-70 truncate mt-0.5">{seo.canonicalUrl}</div>
                </button>
              ))}
              <div className="pt-3 flex items-center gap-3 text-xs font-bold text-[#E51919]">
                <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="hover:underline">
                  View sitemap.xml →
                </a>
                <a href="/robots.txt" target="_blank" rel="noopener noreferrer" className="hover:underline">
                  View robots.txt →
                </a>
              </div>
            </div>

            <form
              onSubmit={handleSaveSeo}
              className="lg:col-span-8 rounded-2xl bg-white border border-black/10 p-6 space-y-4"
            >
              <h2 className="font-display text-xl font-bold">
                SEO Settings — {draftSeo.pageKey}
              </h2>
              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <label>Page Title (Ideal: 30–60 chars)</label>
                  <span className="font-mono text-black/55 tabular-nums">{draftSeo.title.length} chars</span>
                </div>
                <input
                  type="text"
                  required
                  value={draftSeo.title}
                  onChange={(e) => setDraftSeo({ ...draftSeo, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#F7F7F8] border border-black/15 text-sm"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <label>Meta Description (Ideal: 120–160 chars)</label>
                  <span className="font-mono text-black/55 tabular-nums">
                    {draftSeo.metaDescription.length} chars
                  </span>
                </div>
                <textarea
                  rows={3}
                  required
                  value={draftSeo.metaDescription}
                  onChange={(e) => setDraftSeo({ ...draftSeo, metaDescription: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#F7F7F8] border border-black/15 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1">Focus Keyword</label>
                  <input
                    type="text"
                    value={draftSeo.focusKeyword}
                    onChange={(e) => setDraftSeo({ ...draftSeo, focusKeyword: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#F7F7F8] border border-black/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Canonical URL Path</label>
                  <input
                    type="text"
                    value={draftSeo.canonicalUrl}
                    onChange={(e) => setDraftSeo({ ...draftSeo, canonicalUrl: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#F7F7F8] border border-black/15 text-sm font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Social Sharing (OG) Image URL</label>
                <input
                  type="text"
                  value={draftSeo.ogImage}
                  onChange={(e) => setDraftSeo({ ...draftSeo, ogImage: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#F7F7F8] border border-black/15 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={busy || !isAdmin}
                className="px-6 py-3 rounded-xl bg-[#E51919] text-white font-bold text-sm cursor-pointer disabled:opacity-40"
              >
                Save SEO Metadata
              </button>
            </form>
          </div>
        )}

        {/* TAB 7: INQUIRIES INBOX */}
        {activeTab === 'inquiries' && (
          <div className="rounded-2xl bg-white border border-black/10 p-6 space-y-4">
            <h2 className="font-display text-xl font-bold">
              Customer Delivery &amp; Catering Inquiries
            </h2>
            {!isAdmin ? (
              <p className="text-sm text-black/65">
                Sign in with your administrator Google account to view customer inquiries.
              </p>
            ) : inquiries.length === 0 ? (
              <p className="text-sm text-black/65">
                No customer inquiries recorded yet. Submissions from the Order Modal and Contact Page appear here automatically.
              </p>
            ) : (
              <div className="divide-y divide-black/10">
                {inquiries.map((inq) => (
                  <div key={inq.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#E51919]">
                        <span>{inq.type}</span>
                        <span aria-hidden="true">·</span>
                        <span>Branch: {inq.branchId}</span>
                        {inq.type === 'catering' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{inq.guestCount} guests</span>
                          </>
                        )}
                      </div>
                      <div className="font-display font-bold text-base">
                        {inq.customerName} —{' '}
                        <a href={`tel:${inq.phone}`} className="font-mono text-sm underline">
                          {inq.phone}
                        </a>
                      </div>
                      <p className="text-sm text-black/75">{inq.message}</p>
                    </div>

                    <select
                      aria-label={`Status for ${inq.customerName}`}
                      value={inq.status}
                      onChange={(e) =>
                        inq.id && handleInquiryStatus(inq.id, e.target.value as InquiryStatus)
                      }
                      className="px-3 py-2 rounded-lg bg-[#F7F7F8] border border-black/15 text-xs font-bold shrink-0"
                    >
                      <option value="new">New</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 8: MAINTENANCE & LAUNCH CHECKLIST */}
        {activeTab === 'checklist' && (
          <div className="rounded-2xl bg-white border border-black/10 p-6 space-y-4">
            <h2 className="font-display text-xl font-bold">
              Website Launch &amp; Maintenance Checklist
            </h2>
            <div className="divide-y divide-black/5">
              {checklist.map((item) => (
                <label
                  key={item.id}
                  className="py-3 flex items-center justify-between gap-4 cursor-pointer"
                >
                  <span className="flex items-center gap-3 text-sm">
                    <input
                      type="checkbox"
                      checked={item.completed}
                      onChange={() => void handleToggleChecklist(item)}
                      className="accent-[#E51919] w-4 h-4"
                    />
                    <span className={item.completed ? 'line-through text-black/45' : 'text-[#111113]'}>
                      {item.label}
                    </span>
                  </span>
                  <span className="text-xs font-mono uppercase text-black/45">{item.category}</span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* MENU ITEM EDIT / GUIDED ADD MODAL */}
      {editingMenu && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-xl rounded-2xl bg-[#F7F7F8] border border-black/15 p-6 space-y-4 my-auto">
            <h2 className="font-display text-xl font-bold">
              {menuItems.some((m) => m.id === editingMenu.id)
                ? `Edit "${editingMenu.name}"`
                : 'Guided Add Menu Item'}
            </h2>
            <p className="text-xs text-black/65">
              Step 1: Enter exact product name &amp; ETB price · Step 2: Pick a 4:3 photo · Step 3: Save as Draft or Publish.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Product Name *</label>
                <input
                  type="text"
                  value={editingMenu.name}
                  onChange={(e) => setEditingMenu({ ...editingMenu, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-black/15 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Category *</label>
                <select
                  value={editingMenu.category}
                  onChange={(e) =>
                    setEditingMenu({ ...editingMenu, category: e.target.value as MenuCategory })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-white border border-black/15 text-sm"
                >
                  {(Object.keys(CATEGORY_LABELS) as MenuCategory[]).map((cat) => (
                    <option key={cat} value={cat}>
                      {CATEGORY_LABELS[cat]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Price (ETB) *</label>
                <input
                  type="number"
                  min={0}
                  value={editingMenu.priceEtb}
                  onChange={(e) =>
                    setEditingMenu({ ...editingMenu, priceEtb: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-white border border-black/15 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Sort Order</label>
                <input
                  type="number"
                  min={0}
                  value={editingMenu.sortOrder}
                  onChange={(e) =>
                    setEditingMenu({ ...editingMenu, sortOrder: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-white border border-black/15 text-sm font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Description</label>
              <textarea
                rows={2}
                value={editingMenu.description}
                onChange={(e) => setEditingMenu({ ...editingMenu, description: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-white border border-black/15 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">
                Photo URL (Recommended: 1200×900px 4:3 WebP/JPG)
              </label>
              <input
                type="text"
                value={editingMenu.imageUrl}
                onChange={(e) => setEditingMenu({ ...editingMenu, imageUrl: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-white border border-black/15 text-xs"
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {IMAGE_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setEditingMenu({ ...editingMenu, imageUrl: p.url })}
                    className="px-2 py-1 rounded bg-white border border-black/10 text-[11px] font-semibold hover:border-[#E51919] cursor-pointer"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-xs font-semibold pt-1">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingMenu.isBestseller}
                  onChange={(e) =>
                    setEditingMenu({ ...editingMenu, isBestseller: e.target.checked })
                  }
                />
                <span>Bestseller</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingMenu.isAvailable}
                  onChange={(e) =>
                    setEditingMenu({ ...editingMenu, isAvailable: e.target.checked })
                  }
                />
                <span>Available</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingMenu.isSpicy}
                  onChange={(e) => setEditingMenu({ ...editingMenu, isSpicy: e.target.checked })}
                />
                <span>Spicy</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingMenu.isVegetarian}
                  onChange={(e) =>
                    setEditingMenu({ ...editingMenu, isVegetarian: e.target.checked })
                  }
                />
                <span>Vegetarian</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer text-[#E51919]">
                <input
                  type="checkbox"
                  checked={editingMenu.needsReview}
                  onChange={(e) =>
                    setEditingMenu({ ...editingMenu, needsReview: e.target.checked })
                  }
                />
                <span>Needs Review</span>
              </label>
            </div>

            {menuFormError && (
              <p role="alert" className="text-xs font-bold text-[#E11D48]">
                {menuFormError}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-black/10">
              <button
                type="button"
                onClick={() => setEditingMenu(null)}
                className="px-4 py-2 rounded-lg text-xs font-bold text-black/70 hover:bg-black/5 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleSaveMenu('draft')}
                className="px-4 py-2 rounded-lg bg-white border border-black/15 text-xs font-bold cursor-pointer"
              >
                Save as Draft
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleSaveMenu('published')}
                className="px-4 py-2 rounded-lg bg-[#E51919] text-white text-xs font-bold cursor-pointer"
              >
                Save &amp; Publish
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GALLERY ADD/EDIT MODAL */}
      {editingGallery && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#F7F7F8] border border-black/15 p-6 space-y-4">
            <h2 className="font-display text-xl font-bold">Gallery Photo Details</h2>
            <div>
              <label className="block text-xs font-bold mb-1">Photo Title</label>
              <input
                type="text"
                value={editingGallery.title}
                onChange={(e) => setEditingGallery({ ...editingGallery, title: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-white border border-black/15 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Category</label>
              <select
                value={editingGallery.category}
                onChange={(e) =>
                  setEditingGallery({
                    ...editingGallery,
                    category: e.target.value as GalleryCategory,
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-white border border-black/15 text-sm"
              >
                <option value="burgers">Signature Burgers</option>
                <option value="cheese_pulls">Cheese Pulls</option>
                <option value="drinks">Drinks &amp; Coffee</option>
                <option value="interiors">Restaurant Interiors</option>
                <option value="behind_the_scenes">Behind the Scenes</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Image URL</label>
              <input
                type="text"
                value={editingGallery.imageUrl}
                onChange={(e) =>
                  setEditingGallery({ ...editingGallery, imageUrl: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg bg-white border border-black/15 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">SEO Alt Text</label>
              <input
                type="text"
                value={editingGallery.altText}
                onChange={(e) =>
                  setEditingGallery({ ...editingGallery, altText: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg bg-white border border-black/15 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingGallery(null)}
                className="px-4 py-2 rounded-lg text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy || !isAdmin}
                onClick={() => void handleSaveGallery('draft')}
                className="px-4 py-2 rounded-lg bg-white border border-black/15 text-xs font-bold cursor-pointer disabled:opacity-40"
              >
                Save Draft
              </button>
              <button
                type="button"
                disabled={busy || !isAdmin}
                onClick={() => void handleSaveGallery('published')}
                className="px-4 py-2 rounded-lg bg-[#E51919] text-white text-xs font-bold cursor-pointer disabled:opacity-40"
              >
                Publish
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION DIALOGS */}
      {confirmDeleteMenu && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="max-w-sm w-full rounded-2xl bg-white p-6 space-y-4">
            <h2 className="font-display text-lg font-bold">Confirm Delete Menu Item</h2>
            <p className="text-sm text-black/75">
              Are you sure you want to delete <strong>{confirmDeleteMenu.name}</strong>? You can also mark it Unavailable or Draft instead.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteMenu(null)}
                className="px-4 py-2 rounded-lg text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleConfirmDeleteMenu()}
                className="px-4 py-2 rounded-lg bg-[#E11D48] text-white text-xs font-bold cursor-pointer"
              >
                Delete Item
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmDeleteGallery && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="max-w-sm w-full rounded-2xl bg-white p-6 space-y-4">
            <h2 className="font-display text-lg font-bold">Confirm Delete Photo</h2>
            <p className="text-sm text-black/75">
              Delete <strong>{confirmDeleteGallery.title}</strong> from the gallery?
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteGallery(null)}
                className="px-4 py-2 rounded-lg text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleDeleteGallery()}
                className="px-4 py-2 rounded-lg bg-[#E11D48] text-white text-xs font-bold cursor-pointer"
              >
                Delete Photo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
