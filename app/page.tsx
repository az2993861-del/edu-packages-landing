import React from 'react';
import {
  getPublishedCourses,
  getPublishedFaqs,
  getPublishedProducts,
  getSiteSettings,
} from '@/lib/queries';
import { LandingClient } from '@/components/home/landing-client';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const settings = getSiteSettings();
  const products = getPublishedProducts();
  const faqs = settings.showFaqSection ? getPublishedFaqs() : [];
  const courses = settings.showCoursesSection ? getPublishedCourses() : [];

  const primaryProduct = products.find((p) => p.isFeatured) || products[0];
  const baseUrl = (process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: settings.brandNameEn,
        alternateName: settings.brandNameFa,
        url: baseUrl,
      },
      ...(primaryProduct
        ? [
            {
              '@type': 'Product',
              name: primaryProduct.titleFa,
              alternateName: primaryProduct.titleEn,
              description: primaryProduct.shortDescFa,
              ...(primaryProduct.priceToman
                ? {
                    offers: {
                      '@type': 'Offer',
                      price: primaryProduct.priceToman,
                      priceCurrency: 'IRT',
                      availability: 'https://schema.org/InStock',
                    },
                  }
                : {}),
            },
          ]
        : []),
      ...(faqs.length > 0
        ? [
            {
              '@type': 'FAQPage',
              mainEntity: faqs.map((f) => ({
                '@type': 'Question',
                name: f.questionFa,
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: f.answerFa,
                },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <LandingClient
        initialSettings={settings}
        initialProducts={products}
        initialFaqs={faqs}
        initialCourses={courses}
      />
    </>
  );
}
