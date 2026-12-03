# Talayaban Firestore Security Specification (Phase 0 TDD)

## 1. Core Data Invariants
1. **Default-Deny Catch-All:** Any collection or document path without an explicit allow rule is denied (`match /{document=**} { allow read, write: if false; }`).
2. **Trusted Admin Identity:** Administrator privileges are verified solely via `exists(/databases/$(database)/documents/admins/$(request.auth.uid))` or verified bootstrap admin email (`request.auth.token.email == 'az2993861@gmail.com' && request.auth.token.email_verified == true`). Client-supplied `role: 'admin'` or unverified emails are always rejected.
3. **PII Isolation:** Personal contact details (`email`, `mobile`) are stored in `/users/{userId}/private/{docId}` and restricted to `isOwner(userId) || isAdmin()`. Blanket `isSignedIn()` reads or list queries on `users` are forbidden.
4. **Order & Payment Integrity:**
   - Orders must belong to `request.auth.uid`, match an existing published product on `order_items`, and start with `paymentStatus == 'pending'` and `fulfillmentStatus == 'pending'`.
   - Customers cannot mark an order `paid` or modify `totalToman`, `subtotalToman`, or `paymentStatus` to `paid`/`refunded`.
   - Terminal order payment states (`paid`, `refunded`) are locked against non-admin updates.
5. **Catalog & Coupon Protection:** Only administrators can create, update, or delete `products`, `product_categories`, `courses`, `course_categories`, `lessons`, `discount_codes`, `site_settings`, and `faqs`. Public users can read only published items (`isPublished == true`).
6. **Temporal & Schema Rigor:** Every create/update validates `isValidId()` on document IDs, enforces `hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update, bounded strings/arrays, and server timestamp integrity (`request.time`).

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)

1. **Privilege Escalation on Profile Create (`/users/{uid}`):**
   `{ "uid": "<uid>", "fullName": "Attacker", "role": "admin", "status": "active", ... }` -> Rejected because non-admin creates must enforce `role == 'customer'`.
2. **Role Tampering on Profile Update (`/users/{uid}`):**
   `{ "role": "admin", "updatedAt": request.time }` -> Rejected by `affectedKeys().hasOnly(['fullName', 'preferredLanguage', 'preferredTheme', 'updatedAt'])`.
3. **Admin Collection Self-Registration (`/admins/{uid}`):**
   Non-admin writes `{ "uid": "<uid>", "email": "attacker@example.com", ... }` -> Rejected because `/admins` writes require `isAdmin()`.
4. **Email Spoof Attack (Unverified Admin Email):**
   Token with `email: "az2993861@gmail.com"` and `email_verified: false` attempts admin write -> Rejected because `isAdmin()` mandates `request.auth.token.email_verified == true`.
5. **Shadow Field Injection on Support Ticket (`/support_requests/{id}`):**
   Customer submits valid ticket plus `"adminReply": "Approved refund"` -> Rejected by `keys().hasOnly(...)`.
6. **Cross-User PII Read (`/users/{otherUid}/private/contact`):**
   Authenticated customer reads another user's private contact document -> Rejected by `isOwner(userId) || isAdmin()`.
7. **Unscoped List Query Scraping (`/orders`):**
   Authenticated customer runs `getDocs(collection(db, 'orders'))` without `.where('userId', '==', uid)` -> Rejected by `allow list: if isSignedIn() && resource.data.userId == request.auth.uid`.
8. **Client-Side Price Tampering (`/products/prod_launch_package`):**
   Customer updates `priceToman: 1000` -> Rejected because `products` writes require `isAdmin()`.
9. **Fake Paid Order Creation (`/orders/{id}`):**
   Customer creates order with `"paymentStatus": "paid"` -> Rejected because customer create enforces `paymentStatus == 'pending'`.
10. **Terminal State Bypass on Paid Order (`/orders/{id}`):**
    Customer updates an already `paid` order's `totalToman` or `paymentStatus` -> Rejected by terminal state lock and `affectedKeys` allowlist.
11. **ID Poisoning Attack (`/cart_items/<1500-char-invalid-id>`):**
    Authenticated user creates document with oversized or non-alphanumeric ID -> Rejected by `isValidId(cartItemId)`.
12. **Orphaned Order Item Creation (`/order_items/{id}`):**
    Customer writes `order_items` referencing a non-existent or another user's `orderId` -> Rejected by `exists()` + `get()` Master Gate on `/orders/$(incoming().orderId)`.
