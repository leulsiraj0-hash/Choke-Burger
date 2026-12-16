import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateOrderLineTotal,
  filterMenuItems,
  formatEtb,
  getPaginationPages,
  paginateItems,
  summarizeAnalyticsEvents,
  validateInquiryInput,
} from './menuLogic';
import type { AnalyticsEvent, MenuItem } from '../types/cms';

const sampleMenu: MenuItem[] = [
  {
    id: 'triple-beef-choke',
    name: 'Triple Beef Choke Special',
    category: 'beef',
    priceEtb: 945,
    description: 'Three seared beef patties with signature sauce.',
    imageUrl: '/img/triple.jpg',
    isBestseller: true,
    isAvailable: true,
    isSpicy: false,
    isVegetarian: false,
    status: 'published',
    sortOrder: 1,
    needsReview: false,
    reviewNote: '',
  },
  {
    id: 'spicy-chicken',
    name: 'Spicy Chicken Burger',
    category: 'chicken',
    priceEtb: 945,
    description: 'Crispy fried spicy chicken fillet.',
    imageUrl: '/img/chicken.jpg',
    isBestseller: true,
    isAvailable: true,
    isSpicy: true,
    isVegetarian: false,
    status: 'published',
    sortOrder: 2,
    needsReview: false,
    reviewNote: '',
  },
  {
    id: 'draft-secret-burger',
    name: 'Secret Draft Burger',
    category: 'beef',
    priceEtb: 800,
    description: 'Not published yet.',
    imageUrl: '/img/draft.jpg',
    isBestseller: false,
    isAvailable: true,
    isSpicy: false,
    isVegetarian: false,
    status: 'draft',
    sortOrder: 3,
    needsReview: false,
    reviewNote: '',
  },
  {
    id: 'balck-tea',
    name: 'Balck Tea',
    category: 'hot_drinks',
    priceEtb: 60,
    description: 'Classic black tea.',
    imageUrl: '/img/tea.jpg',
    isBestseller: false,
    isAvailable: true,
    isSpicy: false,
    isVegetarian: true,
    status: 'published',
    sortOrder: 4,
    needsReview: true,
    reviewNote: 'Confirm spelling: Balck Tea -> Black Tea',
  },
];

test('formatEtb formats Ethiopian Birr prices accurately', () => {
  assert.equal(formatEtb(945), '945 ETB');
  assert.equal(formatEtb(1735), '1,735 ETB');
  assert.equal(formatEtb(-10), '0 ETB');
});

test('filterMenuItems hides drafts by default and filters by category and search', () => {
  const published = filterMenuItems(sampleMenu, { tab: 'all' });
  assert.equal(published.length, 3);

  const burgers = filterMenuItems(sampleMenu, { tab: 'burgers' });
  assert.equal(burgers.length, 2);

  const spicySearch = filterMenuItems(sampleMenu, { tab: 'all', search: 'spicy' });
  assert.equal(spicySearch.length, 1);
  assert.equal(spicySearch[0].id, 'spicy-chicken');

  const reviewItems = filterMenuItems(sampleMenu, { includeDrafts: true, onlyNeedsReview: true });
  assert.equal(reviewItems.length, 1);
  assert.equal(reviewItems[0].id, 'balck-tea');
});

test('calculateOrderLineTotal sums base price, add-ons, and quantity', () => {
  const total = calculateOrderLineTotal(945, [{ priceEtb: 90 }, { priceEtb: 200 }], 2);
  assert.equal(total, (945 + 90 + 200) * 2);
});

test('validateInquiryInput rejects invalid fields and enforces catering guest minimum', () => {
  const bad = validateInquiryInput({
    type: 'catering',
    customerName: 'A',
    phone: '123',
    email: 'bad-email',
    branchId: 'lebu',
    guestCount: 2,
    message: 'hi',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.customerName);
  assert.ok(bad.errors.phone);
  assert.ok(bad.errors.email);
  assert.ok(bad.errors.guestCount);
  assert.ok(bad.errors.message);

  const ok = validateInquiryInput({
    type: 'delivery',
    customerName: 'Abebe Bikila',
    phone: '0908616163',
    email: 'abebe@example.com',
    branchId: 'lebu',
    guestCount: 1,
    message: 'Two Triple Beef Choke Specials please.',
  });
  assert.equal(ok.valid, true);
});

test('summarizeAnalyticsEvents returns zero metrics when empty and aggregates real events', () => {
  const empty = summarizeAnalyticsEvents([]);
  assert.equal(empty.totalEvents, 0);
  assert.equal(empty.conversionRatePct, 0);

  const events: AnalyticsEvent[] = [
    { eventType: 'page_view', pagePath: '/', targetId: '', branchId: '', deviceType: 'desktop' },
    { eventType: 'page_view', pagePath: '/menu', targetId: '', branchId: '', deviceType: 'mobile' },
    { eventType: 'phone_click', pagePath: '/locations/lebu', targetId: '0908616163', branchId: 'lebu', deviceType: 'mobile' },
    { eventType: 'product_view', pagePath: '/menu', targetId: 'triple-beef-choke', branchId: '', deviceType: 'desktop' },
  ];
  const summary = summarizeAnalyticsEvents(events);
  assert.equal(summary.totalEvents, 4);
  assert.equal(summary.pageViews, 2);
  assert.equal(summary.phoneClicks, 1);
  assert.equal(summary.ctaClicks, 1);
  assert.equal(summary.conversionRatePct, 50);
  assert.equal(summary.deviceBreakdown.mobile, 2);
  assert.equal(summary.topBranches[0].branchId, 'lebu');
});

test('paginateItems slices 4 items per page and clamps out-of-range pages', () => {
  const list = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const page1 = paginateItems(list, 1, 4);
  assert.deepEqual(page1.items, [1, 2, 3, 4]);
  assert.equal(page1.currentPage, 1);
  assert.equal(page1.totalPages, 3);
  assert.equal(page1.startIndex, 1);
  assert.equal(page1.endIndex, 4);

  const page3 = paginateItems(list, 99, 4);
  assert.deepEqual(page3.items, [9]);
  assert.equal(page3.currentPage, 3);
  assert.equal(page3.startIndex, 9);
  assert.equal(page3.endIndex, 9);

  const empty = paginateItems([], 2, 4);
  assert.deepEqual(empty.items, []);
  assert.equal(empty.totalPages, 1);
  assert.equal(empty.startIndex, 0);
});

test('getPaginationPages formats compact page buttons with ellipsis when needed', () => {
  assert.deepEqual(getPaginationPages(1, 5), [1, 2, 3, 4, 5]);
  assert.deepEqual(getPaginationPages(1, 17), [1, 2, 'ellipsis', 17]);
  assert.deepEqual(getPaginationPages(8, 17), [1, 'ellipsis', 7, 8, 9, 'ellipsis', 17]);
});
