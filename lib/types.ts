export type Language = 'fa' | 'en';
export type ThemeMode = 'light' | 'dark' | 'system';

export type UserRole = 'customer' | 'admin';
export type UserStatus = 'active' | 'suspended';

export type PaymentStatus =
  | 'pending'
  | 'processing'
  | 'paid'
  | 'failed'
  | 'cancelled'
  | 'refunded';

export type FulfillmentStatus =
  | 'pending'
  | 'in_progress'
  | 'delivered'
  | 'cancelled';

export interface PublicUser {
  id: string;
  email: string;
  fullName: string;
  mobile: string | null;
  role: UserRole;
  status: UserStatus;
  emailVerified: boolean;
  preferredLanguage: Language;
  preferredTheme: ThemeMode;
  createdAt: string;
}

export interface ProductCategory {
  id: string;
  slug: string;
  nameFa: string;
  nameEn: string;
  descriptionFa: string;
  descriptionEn: string;
  sortOrder: number;
}

export interface Product {
  id: string;
  categoryId: string | null;
  slug: string;
  titleFa: string;
  titleEn: string;
  shortDescFa: string;
  shortDescEn: string;
  descriptionFa: string;
  descriptionEn: string;
  priceToman: number | null;
  isPublished: boolean;
  isFeatured: boolean;
  productType: 'package' | 'digital' | 'course_bundle';
  featuresFa: string[];
  featuresEn: string[];
  deliverablesFa: string[];
  deliverablesEn: string[];
  targetAudienceFa: string;
  targetAudienceEn: string;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  id?: string;
  productId: string;
  quantity: number;
  product: Product;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string | null;
  courseId: string | null;
  titleSnapshotFa: string;
  titleSnapshotEn: string;
  unitPriceToman: number;
  quantity: number;
  lineTotalToman: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerMobile: string;
  billingCompany: string | null;
  billingAddress: string | null;
  orderNotes: string | null;
  subtotalToman: number;
  discountCode: string | null;
  discountAmountToman: number;
  totalToman: number;
  paymentStatus: PaymentStatus;
  fulfillmentStatus: FulfillmentStatus;
  adminInternalNotes: string | null;
  createdAt: string;
  updatedAt: string;
  items?: OrderItem[];
  latestPayment?: PaymentRecord | null;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  userId: string;
  provider: string;
  mode: 'production' | 'sandbox' | 'unconfigured';
  authority: string | null;
  refId: string | null;
  cardPan: string | null;
  amountToman: number;
  status: PaymentStatus;
  gatewayCode: number | null;
  gatewayMessage: string | null;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DiscountCode {
  id: string;
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  minPurchaseToman: number;
  usageLimit: number | null;
  usedCount: number;
  startsAt: string | null;
  expiresAt: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CourseCategory {
  id: string;
  slug: string;
  nameFa: string;
  nameEn: string;
  sortOrder: number;
}

export interface Lesson {
  id: string;
  courseId: string;
  titleFa: string;
  titleEn: string;
  descriptionFa: string;
  descriptionEn: string;
  videoUrl: string;
  attachmentUrl: string | null;
  attachmentLabel: string | null;
  durationMinutes: number;
  sortOrder: number;
  isFreePreview: boolean;
}

export interface Course {
  id: string;
  categoryId: string | null;
  slug: string;
  titleFa: string;
  titleEn: string;
  shortDescFa: string;
  shortDescEn: string;
  descriptionFa: string;
  descriptionEn: string;
  priceToman: number | null;
  isPublished: boolean;
  comingSoon: boolean;
  coverImageUrl: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  lessons?: Lesson[];
  createdAt: string;
  updatedAt: string;
}

export interface Enrollment {
  id: string;
  userId: string;
  courseId: string;
  orderId: string | null;
  status: 'active' | 'revoked';
  enrolledAt: string;
  course?: Course;
  completedLessonIds?: string[];
}

export interface SupportRequest {
  id: string;
  userId: string;
  userEmail?: string;
  userName?: string;
  subject: string;
  message: string;
  status: 'open' | 'in_review' | 'answered' | 'closed';
  adminReply: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FaqItem {
  id: string;
  questionFa: string;
  questionEn: string;
  answerFa: string;
  answerEn: string;
  sortOrder: number;
  isPublished: boolean;
}

export interface WorkflowStepSetting {
  stepNumber: number;
  titleFa: string;
  titleEn: string;
  descriptionFa: string;
  descriptionEn: string;
}

export interface SiteSettings {
  brandNameFa: string;
  brandNameEn: string;
  logoUrl: string;
  defaultLanguage: Language;
  showCoursesSection: boolean;
  showFaqSection: boolean;
  heroHeadlineFa: string;
  heroHeadlineEn: string;
  heroSubtitleFa: string;
  heroSubtitleEn: string;
  heroPrimaryCtaFa: string;
  heroPrimaryCtaEn: string;
  heroSecondaryCtaFa: string;
  heroSecondaryCtaEn: string;
  contactEmail: string;
  contactPhonePlaceholder: string;
  contactAddressPlaceholderFa: string;
  contactAddressPlaceholderEn: string;
  socialTelegram: string;
  socialInstagram: string;
  socialLinkedin: string;
  footerNoteFa: string;
  footerNoteEn: string;
  workflowSteps: WorkflowStepSetting[];
}

export interface AdminActivityLog {
  id: string;
  adminUserId: string;
  adminEmail?: string;
  action: string;
  targetType: string;
  targetId: string;
  detailsJson: string;
  createdAt: string;
}
