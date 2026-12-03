import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import type { SiteSettings } from '@/lib/types';

declare global {
  var __talayabanDb: DatabaseSync | undefined;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandNameFa: 'طلایابان',
  brandNameEn: 'Talayaban',
  logoUrl: '',
  defaultLanguage: 'fa',
  showCoursesSection: true,
  showFaqSection: true,
  heroHeadlineFa: 'کسب‌وکار اینترنتی خودت را از همین امروز شروع کن',
  heroHeadlineEn: 'Launch Your Online Business With Clarity Today',
  heroSubtitleFa:
    'از ایده تا راه‌اندازی فروشگاه آنلاین؛ مسیر شروع کسب‌وکار دیجیتال را ساده‌تر، سریع‌تر و حرفه‌ای‌تر طی کن.',
  heroSubtitleEn:
    'From initial idea to a functioning online storefront—build your digital business with structured engineering, clear guidance, and room to scale.',
  heroPrimaryCtaFa: 'شروع کسب‌وکار من',
  heroPrimaryCtaEn: 'Start My Business',
  heroSecondaryCtaFa: 'مشاهده پکیج',
  heroSecondaryCtaEn: 'View Launch Package',
  contactEmail: 'contact@talayaban.example',
  contactPhonePlaceholder: 'قابل تنظیم از پنل مدیریت (Placeholder)',
  contactAddressPlaceholderFa: 'آدرس کسب‌وکار پس از ثبت نهایی در پنل مدیریت تنظیم می‌شود',
  contactAddressPlaceholderEn: 'Business address configurable in Administrator Settings',
  socialTelegram: '',
  socialInstagram: '',
  socialLinkedin: '',
  footerNoteFa:
    'پلتفرم طلایابان برای راه‌اندازی اصولی کسب‌وکارهای اینترنتی و آموزش مهارت‌های تجارت آنلاین طراحی شده است.',
  footerNoteEn:
    'Talayaban provides structured online business launch services and future digital commerce education.',
  workflowSteps: [
    {
      stepNumber: 1,
      titleFa: 'انتخاب پکیج راه‌اندازی',
      titleEn: 'Select Launch Package',
      descriptionFa: 'ساختار و امکانات «پکیج راه‌اندازی سریع کسب‌وکار اینترنتی» را بررسی و به سبد خرید اضافه کنید.',
      descriptionEn: 'Review the Fast Online Business Launch Package deliverables and add it to your cart.',
    },
    {
      stepNumber: 2,
      titleFa: 'ایجاد حساب کاربری امن',
      titleEn: 'Create Your Account',
      descriptionFa: 'با ایمیل و رمز عبور معتبر ثبت‌نام کنید تا پنل سفارش‌ها و دسترسی خدمات برای شما فعال شود.',
      descriptionEn: 'Register with your email and password to activate your personal customer portal.',
    },
    {
      stepNumber: 3,
      titleFa: 'ثبت و بررسی سفارش',
      titleEn: 'Complete Order Details',
      descriptionFa: 'اطلاعات تماس، کد تخفیف احتمالی و شرایط استفاده را در صفحه تسویه‌حساب تایید کنید.',
      descriptionEn: 'Confirm your contact details, apply any discount code, and review your order summary.',
    },
    {
      stepNumber: 4,
      titleFa: 'پرداخت امن از طریق درگاه بانکی',
      titleEn: 'Verified Bank Payment',
      descriptionFa: 'پرداخت ریالی/تومانی از طریق درگاه پرداخت زرین‌پال با تایید سمت سرور انجام می‌شود.',
      descriptionEn: 'Complete Toman payment through the Zarinpal gateway adapter with server-side verification.',
    },
    {
      stepNumber: 5,
      titleFa: 'دریافت دسترسی در داشبورد',
      titleEn: 'Access Activated Services',
      descriptionFa: 'بلافاصله پس از تایید تراکنش، سفارش و منابع پکیج در بخش محصولات من در دسترس قرار می‌گیرد.',
      descriptionEn: 'Upon server confirmation, your purchased package resources appear in your dashboard.',
    },
    {
      stepNumber: 6,
      titleFa: 'آغاز فرآیند راه‌اندازی و آموزش',
      titleEn: 'Begin Launch & Onboarding',
      descriptionFa: 'مطابق راهنمای گام‌به‌گام و پشتیبانی مستقیم، فروشگاه اینترنتی خود را آماده بهره‌برداری کنید.',
      descriptionEn: 'Follow the structured launch steps and direct support channel to bring your store online.',
    },
  ],
};

function getDatabasePath(): string {
  const configured = process.env.DATABASE_PATH?.trim();
  if (configured) {
    return path.isAbsolute(configured) ? configured : path.resolve(process.cwd(), configured);
  }
  return path.resolve(process.cwd(), 'data', 'talayaban.db');
}

function hashPasswordRaw(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      passwordHash TEXT NOT NULL,
      fullName TEXT NOT NULL,
      mobile TEXT,
      role TEXT NOT NULL CHECK(role IN ('customer', 'admin')) DEFAULT 'customer',
      status TEXT NOT NULL CHECK(status IN ('active', 'suspended')) DEFAULT 'active',
      emailVerified INTEGER NOT NULL DEFAULT 0,
      preferredLanguage TEXT NOT NULL CHECK(preferredLanguage IN ('fa', 'en')) DEFAULT 'fa',
      preferredTheme TEXT NOT NULL CHECK(preferredTheme IN ('light', 'dark', 'system')) DEFAULT 'system',
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      tokenHash TEXT NOT NULL UNIQUE,
      expiresAt TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS auth_tokens (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('email_verify', 'password_reset')),
      tokenHash TEXT NOT NULL UNIQUE,
      expiresAt TEXT NOT NULL,
      usedAt TEXT,
      createdAt TEXT NOT NULL,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS product_categories (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      nameFa TEXT NOT NULL,
      nameEn TEXT NOT NULL,
      descriptionFa TEXT NOT NULL DEFAULT '',
      descriptionEn TEXT NOT NULL DEFAULT '',
      sortOrder INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      categoryId TEXT,
      slug TEXT NOT NULL UNIQUE,
      titleFa TEXT NOT NULL,
      titleEn TEXT NOT NULL,
      shortDescFa TEXT NOT NULL,
      shortDescEn TEXT NOT NULL,
      descriptionFa TEXT NOT NULL,
      descriptionEn TEXT NOT NULL,
      priceToman INTEGER,
      isPublished INTEGER NOT NULL DEFAULT 1,
      isFeatured INTEGER NOT NULL DEFAULT 0,
      productType TEXT NOT NULL CHECK(productType IN ('package', 'digital', 'course_bundle')) DEFAULT 'package',
      featuresFaJson TEXT NOT NULL DEFAULT '[]',
      featuresEnJson TEXT NOT NULL DEFAULT '[]',
      deliverablesFaJson TEXT NOT NULL DEFAULT '[]',
      deliverablesEnJson TEXT NOT NULL DEFAULT '[]',
      targetAudienceFa TEXT NOT NULL DEFAULT '',
      targetAudienceEn TEXT NOT NULL DEFAULT '',
      imageUrl TEXT NOT NULL DEFAULT '',
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      FOREIGN KEY (categoryId) REFERENCES product_categories(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS cart_items (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      productId TEXT NOT NULL,
      quantity INTEGER NOT NULL CHECK(quantity >= 1),
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      UNIQUE(userId, productId),
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (productId) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      orderNumber TEXT NOT NULL UNIQUE,
      userId TEXT NOT NULL,
      customerName TEXT NOT NULL,
      customerEmail TEXT NOT NULL,
      customerMobile TEXT NOT NULL,
      billingCompany TEXT,
      billingAddress TEXT,
      orderNotes TEXT,
      subtotalToman INTEGER NOT NULL,
      discountCode TEXT,
      discountAmountToman INTEGER NOT NULL DEFAULT 0,
      totalToman INTEGER NOT NULL,
      paymentStatus TEXT NOT NULL CHECK(paymentStatus IN ('pending', 'processing', 'paid', 'failed', 'cancelled', 'refunded')) DEFAULT 'pending',
      fulfillmentStatus TEXT NOT NULL CHECK(fulfillmentStatus IN ('pending', 'in_progress', 'delivered', 'cancelled')) DEFAULT 'pending',
      adminInternalNotes TEXT,
      idempotencyKey TEXT NOT NULL UNIQUE,
      termsAcceptedAt TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id TEXT PRIMARY KEY,
      orderId TEXT NOT NULL,
      productId TEXT,
      courseId TEXT,
      titleSnapshotFa TEXT NOT NULL,
      titleSnapshotEn TEXT NOT NULL,
      unitPriceToman INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      lineTotalToman INTEGER NOT NULL,
      FOREIGN KEY (orderId) REFERENCES orders(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      orderId TEXT NOT NULL,
      userId TEXT NOT NULL,
      provider TEXT NOT NULL DEFAULT 'zarinpal',
      mode TEXT NOT NULL CHECK(mode IN ('production', 'sandbox', 'unconfigured')) DEFAULT 'unconfigured',
      authority TEXT UNIQUE,
      refId TEXT,
      cardPan TEXT,
      amountToman INTEGER NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('pending', 'processing', 'paid', 'failed', 'cancelled', 'refunded')) DEFAULT 'pending',
      gatewayCode INTEGER,
      gatewayMessage TEXT,
      verifiedAt TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      FOREIGN KEY (orderId) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS payment_events (
      id TEXT PRIMARY KEY,
      paymentId TEXT NOT NULL,
      orderId TEXT NOT NULL,
      eventType TEXT NOT NULL,
      payloadJson TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      FOREIGN KEY (paymentId) REFERENCES payments(id) ON DELETE CASCADE,
      FOREIGN KEY (orderId) REFERENCES orders(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS discount_codes (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      type TEXT NOT NULL CHECK(type IN ('percent', 'fixed')),
      value INTEGER NOT NULL,
      minPurchaseToman INTEGER NOT NULL DEFAULT 0,
      usageLimit INTEGER,
      usedCount INTEGER NOT NULL DEFAULT 0,
      startsAt TEXT,
      expiresAt TEXT,
      isActive INTEGER NOT NULL DEFAULT 1,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS discount_redemptions (
      id TEXT PRIMARY KEY,
      discountId TEXT NOT NULL,
      orderId TEXT NOT NULL UNIQUE,
      userId TEXT NOT NULL,
      discountAmountToman INTEGER NOT NULL,
      redeemedAt TEXT NOT NULL,
      FOREIGN KEY (discountId) REFERENCES discount_codes(id) ON DELETE CASCADE,
      FOREIGN KEY (orderId) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS course_categories (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      nameFa TEXT NOT NULL,
      nameEn TEXT NOT NULL,
      sortOrder INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS courses (
      id TEXT PRIMARY KEY,
      categoryId TEXT,
      slug TEXT NOT NULL UNIQUE,
      titleFa TEXT NOT NULL,
      titleEn TEXT NOT NULL,
      shortDescFa TEXT NOT NULL,
      shortDescEn TEXT NOT NULL,
      descriptionFa TEXT NOT NULL,
      descriptionEn TEXT NOT NULL,
      priceToman INTEGER,
      isPublished INTEGER NOT NULL DEFAULT 0,
      comingSoon INTEGER NOT NULL DEFAULT 1,
      coverImageUrl TEXT NOT NULL DEFAULT '',
      level TEXT NOT NULL CHECK(level IN ('beginner', 'intermediate', 'advanced')) DEFAULT 'beginner',
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      FOREIGN KEY (categoryId) REFERENCES course_categories(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS lessons (
      id TEXT PRIMARY KEY,
      courseId TEXT NOT NULL,
      titleFa TEXT NOT NULL,
      titleEn TEXT NOT NULL,
      descriptionFa TEXT NOT NULL DEFAULT '',
      descriptionEn TEXT NOT NULL DEFAULT '',
      videoUrl TEXT NOT NULL DEFAULT '',
      attachmentUrl TEXT,
      attachmentLabel TEXT,
      durationMinutes INTEGER NOT NULL DEFAULT 10,
      sortOrder INTEGER NOT NULL DEFAULT 0,
      isFreePreview INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      FOREIGN KEY (courseId) REFERENCES courses(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS enrollments (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      courseId TEXT NOT NULL,
      orderId TEXT,
      status TEXT NOT NULL CHECK(status IN ('active', 'revoked')) DEFAULT 'active',
      enrolledAt TEXT NOT NULL,
      UNIQUE(userId, courseId),
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (courseId) REFERENCES courses(id) ON DELETE CASCADE,
      FOREIGN KEY (orderId) REFERENCES orders(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS lesson_progress (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      courseId TEXT NOT NULL,
      lessonId TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 1,
      completedAt TEXT NOT NULL,
      UNIQUE(userId, lessonId),
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (courseId) REFERENCES courses(id) ON DELETE CASCADE,
      FOREIGN KEY (lessonId) REFERENCES lessons(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS support_requests (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('open', 'in_review', 'answered', 'closed')) DEFAULT 'open',
      adminReply TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      valueJson TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS faqs (
      id TEXT PRIMARY KEY,
      questionFa TEXT NOT NULL,
      questionEn TEXT NOT NULL,
      answerFa TEXT NOT NULL,
      answerEn TEXT NOT NULL,
      sortOrder INTEGER NOT NULL DEFAULT 0,
      isPublished INTEGER NOT NULL DEFAULT 1,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_activity_logs (
      id TEXT PRIMARY KEY,
      adminUserId TEXT NOT NULL,
      action TEXT NOT NULL,
      targetType TEXT NOT NULL,
      targetId TEXT NOT NULL,
      detailsJson TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      FOREIGN KEY (adminUserId) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(userId, createdAt DESC);
    CREATE INDEX IF NOT EXISTS idx_payments_order ON payments(orderId, createdAt DESC);
    CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(tokenHash);
    CREATE INDEX IF NOT EXISTS idx_lessons_course ON lessons(courseId, sortOrder ASC);
  `);
}

function seedInitialData(db: DatabaseSync) {
  const now = new Date().toISOString();

  // Seed Site Settings if missing
  const existingSettings = db
    .prepare('SELECT key FROM site_settings WHERE key = ?')
    .get('main');
  if (!existingSettings) {
    db.prepare(
      'INSERT INTO site_settings (key, valueJson, updatedAt) VALUES (?, ?, ?)'
    ).run('main', JSON.stringify(DEFAULT_SITE_SETTINGS), now);
  }

  // Seed Product Category
  const existingCat = db
    .prepare('SELECT id FROM product_categories WHERE slug = ?')
    .get('business-launch');
  let launchCatId = 'cat_business_launch';
  if (!existingCat) {
    db.prepare(
      `INSERT INTO product_categories (id, slug, nameFa, nameEn, descriptionFa, descriptionEn, sortOrder, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      launchCatId,
      'business-launch',
      'پکیج‌های راه‌اندازی کسب‌وکار',
      'Business Launch Packages',
      'راهکارهای ساختاریافته برای راه‌اندازی فروشگاه اینترنتی و ورود به بازار دیجیتال',
      'Structured launch packages for starting and digitizing online stores',
      1,
      now
    );
  } else {
    launchCatId = (existingCat as { id: string }).id;
  }

  // Seed Primary Flagship Package with NULL price (unconfigured commercial price until admin sets it)
  const existingProduct = db
    .prepare('SELECT id FROM products WHERE slug = ?')
    .get('fast-online-business-launch-package');
  if (!existingProduct) {
    db.prepare(
      `INSERT INTO products (
        id, categoryId, slug, titleFa, titleEn, shortDescFa, shortDescEn,
        descriptionFa, descriptionEn, priceToman, isPublished, isFeatured,
        productType, featuresFaJson, featuresEnJson, deliverablesFaJson, deliverablesEnJson,
        targetAudienceFa, targetAudienceEn, imageUrl, createdAt, updatedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      'prod_launch_package',
      launchCatId,
      'fast-online-business-launch-package',
      'پکیج راه‌اندازی سریع کسب‌وکار اینترنتی',
      'Fast Online Business Launch Package',
      'زیرساخت کامل فروشگاه اینترنتی، ساختار مدیریت محصول و سفارش، و نقشه راه عملی برای شروع فروش آنلاین.',
      'Complete online storefront foundation, product & order management structure, and step-by-step launch guidance.',
      'این پکیج برای افرادی که قصد شروع نخستین کسب‌وکار اینترنتی خود را دارند و صاحبان کسب‌وکارهای سنتی که می‌خواهند فروش آنلاین را به‌صورت اصولی آغاز کنند طراحی شده است. تمرکز این پکیج بر حذف پیچیدگی‌های فنی، استقرار فروشگاه آماده کار، و آموزش استفاده از پنل مدیریت است تا بتوانید بر عرضه محصول و تعامل با مشتریان تمرکز کنید.',
      'Designed for first-time online founders and traditional shop owners transitioning to digital commerce. This package removes technical friction by delivering a structured online store foundation, clear product and order management workflows, and practical onboarding guidance.',
      null, // Unconfigured price state by default — editable from Admin Dashboard
      1,
      1,
      'package',
      JSON.stringify([
        'ساختار آماده فروشگاه اینترنتی ریسپانسیو موبایل و دسکتاپ',
        'پنل مدیریت ساده محصولات، موجودی و سفارش‌ها',
        'معماری اتصال به درگاه پرداخت بانکی ایران',
        'راهنمای گام‌به‌گام شروع عملیات و ثبت محصولات اولیه',
        'زیرساخت ماژولار برای افزودن دوره‌ها و خدمات جدید در آینده',
      ]),
      JSON.stringify([
        'Responsive storefront layout ready for mobile and desktop shoppers',
        'Streamlined product catalog and order fulfillment management',
        'Iranian bank payment gateway integration architecture',
        'Step-by-step launch checklist and operational onboarding guide',
        'Modular foundation ready for future digital courses and growth',
      ]),
      JSON.stringify([
        'راه‌اندازی هسته فروشگاه آنلاین و صفحات کلیدی خرید',
        'پیکربندی اولیه دسته‌بندی‌ها، ثبت محصول و جریان سبد خرید',
        'مستندات فنی و راهنمای کاربری برای مدیر فروشگاه',
        'دسترسی به پشتیبانی اولیه در داشبورد کاربری',
      ]),
      JSON.stringify([
        'Core online storefront deployment and essential shopping flows',
        'Initial category, product, and cart/checkout workflow setup',
        'Clear operator documentation and storefront management guide',
        'Direct ticket-based onboarding support in the customer portal',
      ]),
      'مناسب برای مبتدیان علاقه‌مند به شروع کسب‌وکار آنلاین و صاحبان فروشگاه‌های سنتی در حال انتقال به فروش اینترنتی.',
      'Ideal for aspiring online founders and traditional business owners moving operations online.',
      '/images/package_showcase.jpg',
      now,
      now
    );
  }

  // Seed Course Categories (Courses remain empty / coming soon unless admin adds & publishes them)
  const existingCourseCat = db
    .prepare('SELECT id FROM course_categories WHERE slug = ?')
    .get('ecommerce-foundations');
  if (!existingCourseCat) {
    db.prepare(
      `INSERT INTO course_categories (id, slug, nameFa, nameEn, sortOrder, createdAt)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      'ccat_foundations',
      'ecommerce-foundations',
      'اصول راه‌اندازی فروشگاه آنلاین',
      'Online Store Foundations',
      1,
      now
    );
    db.prepare(
      `INSERT INTO course_categories (id, slug, nameFa, nameEn, sortOrder, createdAt)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      'ccat_operations',
      'digital-operations',
      'مدیریت عملیات و رشد دیجیتال',
      'Digital Operations & Growth',
      2,
      now
    );
  }

  // Seed Manageable FAQs
  const faqCount = db.prepare('SELECT COUNT(*) as cnt FROM faqs').get() as { cnt: number };
  if (faqCount.cnt === 0) {
    const insertFaq = db.prepare(
      `INSERT INTO faqs (id, questionFa, questionEn, answerFa, answerEn, sortOrder, isPublished, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const defaultFaqs = [
      {
        id: 'faq_1',
        qFa: 'این پکیج دقیقاً برای چه کسانی مناسب است؟',
        qEn: 'Who is the Fast Online Business Launch Package designed for?',
        aFa: 'این پکیج هم برای افرادی که هیچ تجربه فنی قبلی ندارند و می‌خواهند اولین فروشگاه اینترنتی خود را بسازند، و هم برای کسب‌وکارهای سنتی که قصد ورود حرفه‌ای به فروش آنلاین را دارند طراحی شده است.',
        aEn: 'It is built both for beginners starting their very first online venture without technical complexity and for traditional merchants transitioning their catalog online.',
        order: 1,
      },
      {
        id: 'faq_2',
        qFa: 'اگر دانش برنامه‌نویسی نداشته باشم می‌توانم فروشگاه را مدیریت کنم؟',
        qEn: 'Can I manage my store without coding knowledge?',
        aFa: 'بله. تمام بخش‌های مدیریت محصولات، سفارش‌ها، تخفیف‌ها و تنظیمات اصلی از طریق پنل گرافیکی ساده و قابل فهم انجام می‌شود و همراه با راهنمای عملی ارائه می‌گردد.',
        aEn: 'Yes. Product listings, order tracking, discounts, and core store settings are managed through a visual dashboard backed by practical onboarding documentation.',
        order: 2,
      },
      {
        id: 'faq_3',
        qFa: 'قیمت پکیج چطور تعیین و پرداخت می‌شود؟',
        qEn: 'How is the package priced and paid?',
        aFa: 'قیمت رسمی پکیج به تومان توسط مدیر پلتفرم در سامانه تنظیم می‌شود و پس از فعال‌سازی، پرداخت به‌صورت مستقیم و امن از طریق درگاه پرداخت بانکی زرین‌پال با تایید سمت سرور انجام می‌گیرد.',
        aEn: 'Official Toman pricing is configured directly by the platform administrator. Once published, payments are processed securely in Toman via the server-verified Zarinpal gateway.',
        order: 3,
      },
      {
        id: 'faq_4',
        qFa: 'آیا در آینده می‌توانم از دوره‌های آموزشی نیز استفاده کنم؟',
        qEn: 'Will future online courses integrate with my existing account?',
        aFa: 'بله. زیرساخت کاتالوگ دوره‌ها، ثبت‌نام، مشاهده درس‌ها و پیگیری پیشرفت یادگیری از ابتدا در حساب کاربری شما آماده شده است تا هر زمان که دوره‌های جدید منتشر شوند به سادگی به آن‌ها دسترسی داشته باشید.',
        aEn: 'Yes. Course enrollment, lesson viewing, and progress tracking are already built into your Talayaban account for seamless access as courses are published.',
        order: 4,
      },
    ];
    for (const item of defaultFaqs) {
      insertFaq.run(
        item.id,
        item.qFa,
        item.qEn,
        item.aFa,
        item.aEn,
        item.order,
        1,
        now,
        now
      );
    }
  }

  // Optional Env-Configured Admin Seeding (Never hardcodes a password!)
  const envAdminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const envAdminPass = process.env.ADMIN_PASSCODE?.trim();
  if (envAdminEmail && envAdminPass && envAdminPass.length >= 8) {
    const existingAdmin = db
      .prepare('SELECT id, role FROM users WHERE email = ?')
      .get(envAdminEmail) as { id: string; role: string } | undefined;
    if (!existingAdmin) {
      db.prepare(
        `INSERT INTO users (id, email, passwordHash, fullName, mobile, role, status, emailVerified, preferredLanguage, preferredTheme, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, 'admin', 'active', 1, 'fa', 'system', ?, ?)`
      ).run(
        `usr_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`,
        envAdminEmail,
        hashPasswordRaw(envAdminPass),
        'مدیر سیستم طلایابان',
        null,
        now,
        now
      );
    }
  }
}

export function getDb(): DatabaseSync {
  if (!globalThis.__talayabanDb) {
    const dbPath = getDatabasePath();
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    const db = new DatabaseSync(dbPath);
    initSchema(db);
    seedInitialData(db);
    globalThis.__talayabanDb = db;
  }
  return globalThis.__talayabanDb;
}

export function withTransaction<T>(fn: (db: DatabaseSync) => T): T {
  const db = getDb();
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = fn(db);
    db.exec('COMMIT');
    return result;
  } catch (error) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // ignore rollback error if already rolled back
    }
    throw error;
  }
}

export function generateId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
}
