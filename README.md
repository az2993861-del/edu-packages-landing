# Talayaban (طلایابان)

**Talayaban** is a bilingual (Persian RTL / English LTR), full-stack e-commerce and online learning platform built with Next.js App Router, TypeScript, Tailwind CSS v4, and a persistent SQLite database (`node:sqlite`). It is designed to sell the flagship **«پکیج راه‌اندازی سریع کسب‌وکار اینترنتی»** (*Fast Online Business Launch Package*) and scale smoothly into paid digital courses.

---

## 1. Technology Stack

- **Framework**: Next.js 15+ (App Router, Server Components + API Routes)
- **Language**: TypeScript 5
- **Styling & Theme**: Tailwind CSS v4 (`@custom-variant dark`), OS-aware Dark & Light themes
- **Animations & Icons**: `motion/react` (with `prefers-reduced-motion`), `lucide-react`
- **Database**: Node.js built-in persistent SQLite (`node:sqlite`, WAL mode, foreign keys, atomic `BEGIN IMMEDIATE` transactions)
- **Authentication**: Server-side `crypto.scryptSync` password hashing, HMAC-SHA256 signed session tokens (`HttpOnly; Secure; SameSite=None; Partitioned` cookies + Bearer token support), email verification tokens, password reset tokens
- **Validation & Charts**: `zod`, `recharts`
- **Payment Integration**: Modular `PaymentGatewayAdapter` with `ZarinpalAdapter` (v4 production, sandbox, and explicit unconfigured modes)

---

## 2. Prerequisites

- Node.js **v22.13+** (for built-in `node:sqlite`)
- `npm` or `bun`

---

## 3. Installation & Development Commands

```bash
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:3000`.

Useful scripts:
- `npm run dev` — Start development server on port 3000
- `npm run build` — Production build
- `npm run start` — Start production server
- `npm run lint` — Run ESLint checks
- `node --test tests/platform.test.mjs` — Run automated backend/security test suite

---

## 4. Database Setup

The SQLite database initializes automatically on first server request at `DATABASE_PATH` (default `./data/talayaban.db`). No external database daemon is required.

On first boot, the schema creates 21 normalized tables (`users`, `sessions`, `auth_tokens`, `product_categories`, `products`, `cart_items`, `orders`, `order_items`, `payments`, `payment_events`, `discount_codes`, `discount_redemptions`, `course_categories`, `courses`, `lessons`, `enrollments`, `lesson_progress`, `support_requests`, `site_settings`, `faqs`, `admin_activity_logs`) and seeds:
- Default `site_settings`
- Default `faqs`
- The primary package **«پکیج راه‌اندازی سریع کسب‌وکار اینترنتی»** with `priceToman = NULL` (unconfigured commercial state until edited by an administrator)

---

## 5. Administrator Setup

There are **two secure ways** to initialize the first administrator account (no hardcoded passwords exist):

1. **Inline First-Run Bootstrap (`/admin`)**:
   If no administrator account exists in the database yet and `ADMIN_PASSCODE` is unset, navigating to `/admin` displays a one-time setup form backed by `POST /api/auth/admin-bootstrap`. Once the first admin account is created, the bootstrap endpoint permanently locks itself.
2. **Environment-Driven Bootstrap**:
   Set `ADMIN_EMAIL` and `ADMIN_PASSCODE` (minimum 8 characters) in your server environment variables prior to startup.

---

## 6. Payment Gateway Configuration (Zarinpal)

Payment credentials stay strictly on the server:
- `ZARINPAL_MERCHANT_ID`: Your 36-character Zarinpal Merchant UUID.
- `ZARINPAL_SANDBOX`: Set to `"true"` for `sandbox.zarinpal.com` or `"false"` for live `payment.zarinpal.com`.
- `APP_URL`: Public URL used to construct `/payment/callback` URLs.

If `ZARINPAL_MERCHANT_ID` is empty, the checkout flow saves orders as `pending` with an explicit notice and never simulates a fake `"paid"` transaction.

---

## 7. Email Authentication Configuration

Email verification and password reset tokens are generated with `crypto.randomBytes` and stored as HMAC-SHA256 hashes in `auth_tokens`.
- Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `EMAIL_FROM` for production email delivery.
- When `SMTP_HOST` is empty (preview/development mode), the verification/reset endpoint returns a preview token directly in the UI so the full verification and reset workflows can be tested without external SMTP credentials.

---

## 8. Environment Variables

See `.env.example` for the complete list of supported variables without secret values.

---

## 9. Build & Deployment

```bash
npm run build
npm run start
```

Ensure `./data` and `./public/uploads` are backed by persistent storage in containerized deployments.

---

## 10. Known Limitations

- Built-in `node:sqlite` emits Node's standard `ExperimentalWarning` on startup in Node 22.
- Live Zarinpal redirection requires a valid `ZARINPAL_MERCHANT_ID` and public reachable `APP_URL`.
- Outbound verification/reset emails require configuring an external SMTP relay in production.
