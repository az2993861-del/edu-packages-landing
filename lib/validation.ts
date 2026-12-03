import { z } from 'zod';

export const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180).transform((v) => v.toLowerCase()),
  mobile: z
    .string()
    .trim()
    .regex(/^09\d{9}$/, 'INVALID_MOBILE')
    .optional()
    .or(z.literal('')),
  password: z.string().min(8).max(128),
  preferredLanguage: z.enum(['fa', 'en']).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(180).transform((v) => v.toLowerCase()),
  password: z.string().min(1).max(128),
});

export const adminBootstrapSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180).transform((v) => v.toLowerCase()),
  password: z.string().min(10).max(128),
});

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  mobile: z
    .string()
    .trim()
    .regex(/^09\d{9}$/, 'INVALID_MOBILE')
    .optional()
    .or(z.literal('')),
  preferredLanguage: z.enum(['fa', 'en']),
  preferredTheme: z.enum(['light', 'dark', 'system']),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: z.string().min(8).max(128),
});

export const passwordResetRequestSchema = z.object({
  email: z.string().trim().email().max(180).transform((v) => v.toLowerCase()),
});

export const passwordResetConfirmSchema = z.object({
  token: z.string().trim().min(16).max(200),
  newPassword: z.string().min(8).max(128),
});

export const checkoutCreateOrderSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  customerEmail: z.string().trim().email().max(180).transform((v) => v.toLowerCase()),
  customerMobile: z.string().trim().regex(/^09\d{9}$/, 'INVALID_MOBILE'),
  billingCompany: z.string().trim().max(140).optional().or(z.literal('')),
  billingAddress: z.string().trim().max(400).optional().or(z.literal('')),
  orderNotes: z.string().trim().max(1000).optional().or(z.literal('')),
  discountCode: z.string().trim().max(50).optional().or(z.literal('')),
  termsAccepted: z.literal(true),
  idempotencyKey: z.string().trim().min(12).max(100),
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1).max(80),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .min(1)
    .max(20),
});

export const discountValidateSchema = z.object({
  code: z.string().trim().min(1).max(50),
  subtotalToman: z.number().int().min(0),
});

export const productUpsertSchema = z.object({
  id: z.string().trim().min(1).max(80).optional(),
  categoryId: z.string().trim().max(80).nullable().optional(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
  titleFa: z.string().trim().min(2).max(200),
  titleEn: z.string().trim().min(2).max(200),
  shortDescFa: z.string().trim().min(2).max(400),
  shortDescEn: z.string().trim().min(2).max(400),
  descriptionFa: z.string().trim().min(2).max(5000),
  descriptionEn: z.string().trim().min(2).max(5000),
  priceToman: z.number().int().min(1000).max(2000000000).nullable(),
  isPublished: z.boolean(),
  isFeatured: z.boolean(),
  productType: z.enum(['package', 'digital', 'course_bundle']),
  featuresFa: z.array(z.string().trim().min(1).max(240)).max(25),
  featuresEn: z.array(z.string().trim().min(1).max(240)).max(25),
  deliverablesFa: z.array(z.string().trim().min(1).max(240)).max(25),
  deliverablesEn: z.array(z.string().trim().min(1).max(240)).max(25),
  targetAudienceFa: z.string().trim().max(500),
  targetAudienceEn: z.string().trim().max(500),
  imageUrl: z.string().trim().max(500),
});

export const discountUpsertSchema = z.object({
  id: z.string().trim().max(80).optional(),
  code: z
    .string()
    .trim()
    .min(2)
    .max(40)
    .regex(/^[A-Za-z0-9_-]+$/)
    .transform((v) => v.toUpperCase()),
  type: z.enum(['percent', 'fixed']),
  value: z.number().int().min(1).max(500000000),
  minPurchaseToman: z.number().int().min(0).max(2000000000),
  usageLimit: z.number().int().min(1).max(1000000).nullable(),
  startsAt: z.string().trim().nullable().optional(),
  expiresAt: z.string().trim().nullable().optional(),
  isActive: z.boolean(),
});

export const courseUpsertSchema = z.object({
  id: z.string().trim().max(80).optional(),
  categoryId: z.string().trim().max(80).nullable().optional(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
  titleFa: z.string().trim().min(2).max(200),
  titleEn: z.string().trim().min(2).max(200),
  shortDescFa: z.string().trim().min(2).max(400),
  shortDescEn: z.string().trim().min(2).max(400),
  descriptionFa: z.string().trim().min(2).max(6000),
  descriptionEn: z.string().trim().min(2).max(6000),
  priceToman: z.number().int().min(1000).max(500000000).nullable(),
  isPublished: z.boolean(),
  comingSoon: z.boolean(),
  coverImageUrl: z.string().trim().max(500),
  level: z.enum(['beginner', 'intermediate', 'advanced']),
});

export const lessonUpsertSchema = z.object({
  id: z.string().trim().max(80).optional(),
  courseId: z.string().trim().min(1).max(80),
  titleFa: z.string().trim().min(2).max(200),
  titleEn: z.string().trim().min(2).max(200),
  descriptionFa: z.string().trim().max(2000),
  descriptionEn: z.string().trim().max(2000),
  videoUrl: z.string().trim().max(500),
  attachmentUrl: z.string().trim().max(500).nullable().optional(),
  attachmentLabel: z.string().trim().max(120).nullable().optional(),
  durationMinutes: z.number().int().min(1).max(600),
  sortOrder: z.number().int().min(0).max(500),
  isFreePreview: z.boolean(),
});

export const faqUpsertSchema = z.object({
  id: z.string().trim().max(80).optional(),
  questionFa: z.string().trim().min(3).max(400),
  questionEn: z.string().trim().min(3).max(400),
  answerFa: z.string().trim().min(3).max(2000),
  answerEn: z.string().trim().min(3).max(2000),
  sortOrder: z.number().int().min(0).max(500),
  isPublished: z.boolean(),
});

export const supportCreateSchema = z.object({
  subject: z.string().trim().min(3).max(160),
  message: z.string().trim().min(10).max(3000),
});

export const supportReplySchema = z.object({
  status: z.enum(['open', 'in_review', 'answered', 'closed']),
  adminReply: z.string().trim().max(3000),
});
