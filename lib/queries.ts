import { getDb, DEFAULT_SITE_SETTINGS } from '@/lib/db';
import type {
  Course,
  CourseCategory,
  DiscountCode,
  FaqItem,
  Lesson,
  Order,
  OrderItem,
  PaymentRecord,
  Product,
  ProductCategory,
  SiteSettings,
} from '@/lib/types';

export function mapProductRow(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    categoryId: row.categoryId ? String(row.categoryId) : null,
    slug: String(row.slug),
    titleFa: String(row.titleFa),
    titleEn: String(row.titleEn),
    shortDescFa: String(row.shortDescFa),
    shortDescEn: String(row.shortDescEn),
    descriptionFa: String(row.descriptionFa),
    descriptionEn: String(row.descriptionEn),
    priceToman: row.priceToman === null || row.priceToman === undefined ? null : Number(row.priceToman),
    isPublished: Boolean(row.isPublished),
    isFeatured: Boolean(row.isFeatured),
    productType: (row.productType as Product['productType']) || 'package',
    featuresFa: safeJsonArray(row.featuresFaJson),
    featuresEn: safeJsonArray(row.featuresEnJson),
    deliverablesFa: safeJsonArray(row.deliverablesFaJson),
    deliverablesEn: safeJsonArray(row.deliverablesEnJson),
    targetAudienceFa: String(row.targetAudienceFa || ''),
    targetAudienceEn: String(row.targetAudienceEn || ''),
    imageUrl: String(row.imageUrl || '/images/package_showcase.jpg'),
    createdAt: String(row.createdAt),
    updatedAt: String(row.updatedAt),
  };
}

function safeJsonArray(raw: unknown): string[] {
  if (typeof raw !== 'string') return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function getSiteSettings(): SiteSettings {
  const db = getDb();
  const row = db
    .prepare('SELECT valueJson FROM site_settings WHERE key = ?')
    .get('main') as { valueJson: string } | undefined;
  if (!row) return DEFAULT_SITE_SETTINGS;
  try {
    return { ...DEFAULT_SITE_SETTINGS, ...JSON.parse(row.valueJson) };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export function getPublishedProducts(): Product[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM products WHERE isPublished = 1 ORDER BY isFeatured DESC, createdAt DESC')
    .all() as Record<string, unknown>[];
  return rows.map(mapProductRow);
}

export function getAllProductsAdmin(): Product[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM products ORDER BY isFeatured DESC, createdAt DESC')
    .all() as Record<string, unknown>[];
  return rows.map(mapProductRow);
}

export function getProductCategories(): ProductCategory[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM product_categories ORDER BY sortOrder ASC')
    .all() as Record<string, unknown>[];
  return rows.map((r) => ({
    id: String(r.id),
    slug: String(r.slug),
    nameFa: String(r.nameFa),
    nameEn: String(r.nameEn),
    descriptionFa: String(r.descriptionFa || ''),
    descriptionEn: String(r.descriptionEn || ''),
    sortOrder: Number(r.sortOrder || 0),
  }));
}

export function getPublishedFaqs(): FaqItem[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM faqs WHERE isPublished = 1 ORDER BY sortOrder ASC, createdAt ASC')
    .all() as Record<string, unknown>[];
  return rows.map((r) => ({
    id: String(r.id),
    questionFa: String(r.questionFa),
    questionEn: String(r.questionEn),
    answerFa: String(r.answerFa),
    answerEn: String(r.answerEn),
    sortOrder: Number(r.sortOrder || 0),
    isPublished: Boolean(r.isPublished),
  }));
}

export function getAllFaqsAdmin(): FaqItem[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM faqs ORDER BY sortOrder ASC, createdAt ASC')
    .all() as Record<string, unknown>[];
  return rows.map((r) => ({
    id: String(r.id),
    questionFa: String(r.questionFa),
    questionEn: String(r.questionEn),
    answerFa: String(r.answerFa),
    answerEn: String(r.answerEn),
    sortOrder: Number(r.sortOrder || 0),
    isPublished: Boolean(r.isPublished),
  }));
}

export function getCourseCategories(): CourseCategory[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM course_categories ORDER BY sortOrder ASC')
    .all() as Record<string, unknown>[];
  return rows.map((r) => ({
    id: String(r.id),
    slug: String(r.slug),
    nameFa: String(r.nameFa),
    nameEn: String(r.nameEn),
    sortOrder: Number(r.sortOrder || 0),
  }));
}

export function mapCourseRow(row: Record<string, unknown>): Course {
  return {
    id: String(row.id),
    categoryId: row.categoryId ? String(row.categoryId) : null,
    slug: String(row.slug),
    titleFa: String(row.titleFa),
    titleEn: String(row.titleEn),
    shortDescFa: String(row.shortDescFa),
    shortDescEn: String(row.shortDescEn),
    descriptionFa: String(row.descriptionFa),
    descriptionEn: String(row.descriptionEn),
    priceToman: row.priceToman === null || row.priceToman === undefined ? null : Number(row.priceToman),
    isPublished: Boolean(row.isPublished),
    comingSoon: Boolean(row.comingSoon),
    coverImageUrl: String(row.coverImageUrl || '/images/course_foundation.jpg'),
    level: (row.level as Course['level']) || 'beginner',
    createdAt: String(row.createdAt),
    updatedAt: String(row.updatedAt),
  };
}

export function getCourseLessons(courseId: string): Lesson[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM lessons WHERE courseId = ? ORDER BY sortOrder ASC, createdAt ASC')
    .all(courseId) as Record<string, unknown>[];
  return rows.map((r) => ({
    id: String(r.id),
    courseId: String(r.courseId),
    titleFa: String(r.titleFa),
    titleEn: String(r.titleEn),
    descriptionFa: String(r.descriptionFa || ''),
    descriptionEn: String(r.descriptionEn || ''),
    videoUrl: String(r.videoUrl || ''),
    attachmentUrl: r.attachmentUrl ? String(r.attachmentUrl) : null,
    attachmentLabel: r.attachmentLabel ? String(r.attachmentLabel) : null,
    durationMinutes: Number(r.durationMinutes || 10),
    sortOrder: Number(r.sortOrder || 0),
    isFreePreview: Boolean(r.isFreePreview),
  }));
}

export function getPublishedCourses(): Course[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM courses WHERE isPublished = 1 ORDER BY createdAt DESC')
    .all() as Record<string, unknown>[];
  return rows.map((r) => {
    const c = mapCourseRow(r);
    c.lessons = getCourseLessons(c.id);
    return c;
  });
}

export function hydrateOrder(row: Record<string, unknown>): Order {
  const db = getDb();
  const id = String(row.id);
  const itemRows = db
    .prepare('SELECT * FROM order_items WHERE orderId = ?')
    .all(id) as Record<string, unknown>[];
  const items: OrderItem[] = itemRows.map((i) => ({
    id: String(i.id),
    orderId: String(i.orderId),
    productId: i.productId ? String(i.productId) : null,
    courseId: i.courseId ? String(i.courseId) : null,
    titleSnapshotFa: String(i.titleSnapshotFa),
    titleSnapshotEn: String(i.titleSnapshotEn),
    unitPriceToman: Number(i.unitPriceToman),
    quantity: Number(i.quantity),
    lineTotalToman: Number(i.lineTotalToman),
  }));

  const payRow = db
    .prepare('SELECT * FROM payments WHERE orderId = ? ORDER BY createdAt DESC LIMIT 1')
    .get(id) as Record<string, unknown> | undefined;

  const latestPayment: PaymentRecord | null = payRow
    ? {
        id: String(payRow.id),
        orderId: String(payRow.orderId),
        userId: String(payRow.userId),
        provider: String(payRow.provider),
        mode: payRow.mode as PaymentRecord['mode'],
        authority: payRow.authority ? String(payRow.authority) : null,
        refId: payRow.refId ? String(payRow.refId) : null,
        cardPan: payRow.cardPan ? String(payRow.cardPan) : null,
        amountToman: Number(payRow.amountToman),
        status: payRow.status as PaymentRecord['status'],
        gatewayCode: payRow.gatewayCode === null ? null : Number(payRow.gatewayCode),
        gatewayMessage: payRow.gatewayMessage ? String(payRow.gatewayMessage) : null,
        verifiedAt: payRow.verifiedAt ? String(payRow.verifiedAt) : null,
        createdAt: String(payRow.createdAt),
        updatedAt: String(payRow.updatedAt),
      }
    : null;

  return {
    id,
    orderNumber: String(row.orderNumber),
    userId: String(row.userId),
    customerName: String(row.customerName),
    customerEmail: String(row.customerEmail),
    customerMobile: String(row.customerMobile),
    billingCompany: row.billingCompany ? String(row.billingCompany) : null,
    billingAddress: row.billingAddress ? String(row.billingAddress) : null,
    orderNotes: row.orderNotes ? String(row.orderNotes) : null,
    subtotalToman: Number(row.subtotalToman),
    discountCode: row.discountCode ? String(row.discountCode) : null,
    discountAmountToman: Number(row.discountAmountToman || 0),
    totalToman: Number(row.totalToman),
    paymentStatus: row.paymentStatus as Order['paymentStatus'],
    fulfillmentStatus: row.fulfillmentStatus as Order['fulfillmentStatus'],
    adminInternalNotes: row.adminInternalNotes ? String(row.adminInternalNotes) : null,
    createdAt: String(row.createdAt),
    updatedAt: String(row.updatedAt),
    items,
    latestPayment,
  };
}

export function mapDiscountRow(row: Record<string, unknown>): DiscountCode {
  return {
    id: String(row.id),
    code: String(row.code),
    type: row.type as 'percent' | 'fixed',
    value: Number(row.value),
    minPurchaseToman: Number(row.minPurchaseToman || 0),
    usageLimit: row.usageLimit === null || row.usageLimit === undefined ? null : Number(row.usageLimit),
    usedCount: Number(row.usedCount || 0),
    startsAt: row.startsAt ? String(row.startsAt) : null,
    expiresAt: row.expiresAt ? String(row.expiresAt) : null,
    isActive: Boolean(row.isActive),
    createdAt: String(row.createdAt),
    updatedAt: String(row.updatedAt),
  };
}

export function evaluateDiscountCode(
  codeRaw: string,
  subtotalToman: number
):
  | { valid: true; discount: DiscountCode; discountAmountToman: number }
  | { valid: false; reason: string } {
  const code = codeRaw.trim().toUpperCase();
  if (!code) return { valid: false, reason: 'DISCOUNT_EMPTY' };

  const db = getDb();
  const row = db
    .prepare('SELECT * FROM discount_codes WHERE code = ?')
    .get(code) as Record<string, unknown> | undefined;

  if (!row) return { valid: false, reason: 'DISCOUNT_NOT_FOUND' };
  const discount = mapDiscountRow(row);

  if (!discount.isActive) return { valid: false, reason: 'DISCOUNT_INACTIVE' };

  const nowMs = Date.now();
  if (discount.startsAt && new Date(discount.startsAt).getTime() > nowMs) {
    return { valid: false, reason: 'DISCOUNT_NOT_STARTED' };
  }
  if (discount.expiresAt && new Date(discount.expiresAt).getTime() < nowMs) {
    return { valid: false, reason: 'DISCOUNT_EXPIRED' };
  }
  if (discount.usageLimit !== null && discount.usedCount >= discount.usageLimit) {
    return { valid: false, reason: 'DISCOUNT_LIMIT_REACHED' };
  }
  if (subtotalToman < discount.minPurchaseToman) {
    return { valid: false, reason: 'DISCOUNT_MIN_PURCHASE' };
  }

  let discountAmount = 0;
  if (discount.type === 'percent') {
    const pct = Math.min(100, Math.max(0, discount.value));
    discountAmount = Math.floor((subtotalToman * pct) / 100);
  } else {
    discountAmount = Math.min(subtotalToman, discount.value);
  }

  return {
    valid: true,
    discount,
    discountAmountToman: discountAmount,
  };
}
