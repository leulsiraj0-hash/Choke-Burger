# Security Specification — CHOKE BURGER Firestore Rules

## 1. Data Invariants
1. Public visitors can only read `published` menu items and `published` gallery items (`draft` items are strictly hidden from non-admins).
2. `branches`, `siteConfig`, and `seoPages` are publicly readable for storefront rendering and SEO metadata, and strictly writable only by verified admins.
3. `inquiries` contain customer PII (`customerName`, `phone`, `email`) and can be created by visitors with `status == 'new'` and `createdAt == request.time`, while `get`, `list`, `update`, and `delete` are strictly restricted to verified admins.
4. `analyticsEvents` are anonymous interaction logs (`create` only for visitors with `createdAt == request.time`, no PII fields), readable/deletable only by verified admins.
5. `admins` and `checklistItems` are strictly gated to verified admins (`email_verified == true`).
6. Every document ID path variable is validated with `isValidId()`, every string enforces `.size()` limits, every array enforces bounded `.size()`, and every write validates exact key sets via `hasAll` + `hasOnly`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on Inquiry**: Public visitor sends `{ ...validInquiry, isAdmin: true }` -> DENIED (`hasOnly` check rejects extra field).
2. **Pre-Approved Inquiry Status Spoof**: Public visitor creates inquiry with `status: 'completed'` instead of `'new'` -> DENIED (`data.status == 'new'`).
3. **Timestamp Forgery on Inquiry**: Visitor supplies past `createdAt` timestamp instead of server `request.time` -> DENIED (`data.createdAt == request.time`).
4. **PII Leak via Inquiry List**: Unauthenticated or non-admin user queries `/inquiries` -> DENIED (`isAdmin()` required for read/list).
5. **PII Leak via Inquiry Get**: Non-admin reads `/inquiries/{id}` -> DENIED (`isAdmin()` required).
6. **Draft Menu Item Leak**: Public visitor reads a `menuItems` document with `status: 'draft'` -> DENIED (`existing().status == 'published' || isAdmin()`).
7. **Unverified Admin Email Spoof**: User signs in with `email: 'leulsiraj0@gmail.com'` and `email_verified: false` -> DENIED (`request.auth.token.email_verified == true` required).
8. **Privilege Escalation on Admins Collection**: Non-admin user attempts to write `/admins/{uid}` -> DENIED (`isAdmin()` required).
9. **Resource Poisoning via Oversized ID**: Attacker writes `/inquiries/aaaa...2000chars` -> DENIED (`isValidId(inquiryId)` enforces `<= 128` chars and `^[a-zA-Z0-9_-]+$`).
10. **Negative Menu Price Tampering**: Write to `menuItems` with `priceEtb: -50` -> DENIED (`data.priceEtb >= 0`).
11. **Oversized Message String (DoW)**: Public inquiry with 50KB `message` string -> DENIED (`data.message.size() <= 1200`).
12. **Unbounded Array in SiteConfig**: Write to `siteConfig/main` with 500 items in `featuredItemIds` -> DENIED (`data.featuredItemIds.size() <= 12`).
