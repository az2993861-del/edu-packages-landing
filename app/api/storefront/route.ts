import { NextResponse } from 'next/server';
import {
  getCourseCategories,
  getProductCategories,
  getPublishedCourses,
  getPublishedFaqs,
  getPublishedProducts,
  getSiteSettings,
} from '@/lib/queries';
import { getPaymentGateway } from '@/lib/payment/zarinpal';

export const dynamic = 'force-dynamic';

export async function GET() {
  const settings = getSiteSettings();
  const products = getPublishedProducts();
  const productCategories = getProductCategories();
  const faqs = settings.showFaqSection ? getPublishedFaqs() : [];
  const courses = settings.showCoursesSection ? getPublishedCourses() : [];
  const courseCategories = getCourseCategories();
  const gateway = getPaymentGateway('zarinpal').getStatus();

  return NextResponse.json({
    settings,
    products,
    productCategories,
    faqs,
    courses,
    courseCategories,
    gateway,
  });
}
