'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Layers,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { CartDrawer } from '@/components/cart/cart-drawer';
import { formatNumber, formatToman } from '@/lib/format';
import type { Course, FaqItem, Product, SiteSettings } from '@/lib/types';

interface LandingClientProps {
  initialSettings: SiteSettings;
  initialProducts: Product[];
  initialFaqs: FaqItem[];
  initialCourses: Course[];
}

export function LandingClient({
  initialSettings,
  initialProducts,
  initialFaqs,
  initialCourses,
}: LandingClientProps) {
  const { lang, t, user, addToCart } = useApp();
  const [openFaqId, setOpenFaqId] = useState<string | null>(
    initialFaqs[0]?.id ?? null
  );

  const isRtl = lang === 'fa';
  const DirectionalArrow = isRtl ? ArrowLeft : ArrowRight;

  const heroHeadline = isRtl
    ? initialSettings.heroHeadlineFa
    : initialSettings.heroHeadlineEn;
  const heroSubtitle = isRtl
    ? initialSettings.heroSubtitleFa
    : initialSettings.heroSubtitleEn;
  const primaryCta = isRtl
    ? initialSettings.heroPrimaryCtaFa
    : initialSettings.heroPrimaryCtaEn;
  const secondaryCta = isRtl
    ? initialSettings.heroSecondaryCtaFa
    : initialSettings.heroSecondaryCtaEn;

  const primaryProduct = initialProducts.find((p) => p.isFeatured) || initialProducts[0];
  const extraProducts = initialProducts.filter((p) => p.id !== primaryProduct?.id);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <SiteHeader settings={initialSettings} />
      <CartDrawer />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden border-b border-slate-200/80 dark:border-slate-800/80">
          {/* Subtle atmospheric backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(79,70,229,0.08),transparent_55%)] dark:bg-[radial-gradient(ellipse_at_top_right,rgba(124,58,237,0.18),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(212,175,55,0.08),transparent_50%)]"
          />

          <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
            <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col justify-center lg:col-span-6"
              >
                <p className="text-xs sm:text-sm font-medium text-indigo-700 dark:text-amber-300">
                  {t.hero.kicker}
                </p>

                <h1 className="mt-4 text-balance text-3xl font-bold leading-[1.28] tracking-tight text-slate-950 sm:text-4xl lg:text-[2.85rem] dark:text-white">
                  {heroHeadline}
                </h1>

                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                  {heroSubtitle}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link
                    href="#pricing"
                    className="inline-flex h-12 items-center gap-2 rounded-xl bg-indigo-600 px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 dark:bg-violet-600 dark:hover:bg-violet-500 whitespace-nowrap"
                  >
                    <span>{primaryCta}</span>
                    <DirectionalArrow className="h-4 w-4" />
                  </Link>

                  <Link
                    href="#pricing"
                    className="inline-flex h-12 items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0e1428] dark:text-slate-100 dark:hover:bg-[#151c36] whitespace-nowrap"
                  >
                    <span>{secondaryCta}</span>
                  </Link>
                </div>

                <p className="mt-7 text-xs text-slate-500 dark:text-slate-400">
                  {t.hero.trustNote}
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6 flex"
              >
                <div className="relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-lg dark:border-slate-800 aspect-[16/10] lg:aspect-auto lg:min-h-[380px]">
                  <Image
                    src="/images/hero_workspace.jpg"
                    alt={heroHeadline}
                    fill
                    priority
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#070b19]/50 via-transparent to-transparent"
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* TRUST & BENEFITS SECTION */}
        <section id="services" className="py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl dark:text-white text-balance">
                {t.benefits.sectionTitle}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {t.benefits.sectionSubtitle}
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {t.benefits.items.map((item, idx) => (
                <div
                  key={item.title}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-transform duration-150 hover:-translate-y-0.5 dark:border-slate-800 dark:bg-[#0e1428]"
                >
                  <div>
                    <span className="font-mono-num text-xs font-semibold text-indigo-600 dark:text-amber-400">
                      {formatNumber(idx + 1, lang).padStart(2, lang === 'fa' ? '۰' : '0')}
                    </span>
                    <h3 className="mt-3 text-lg font-semibold text-slate-950 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* TARGET AUDIENCE SECTION */}
        <section className="border-y border-slate-200/80 bg-blue-50/50 py-16 sm:py-20 dark:border-slate-800/80 dark:bg-[#0b1022]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl dark:text-white text-balance">
                {t.audiences.sectionTitle}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {t.audiences.sectionSubtitle}
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
              {[
                { data: t.audiences.beginner, img: '/images/audience_beginner.jpg' },
                { data: t.audiences.traditional, img: '/images/audience_traditional.jpg' },
              ].map((card) => (
                <article
                  key={card.data.title}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0e1428]"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
                    <Image
                      src={card.img}
                      alt={card.data.title}
                      fill
                      referrerPolicy="no-referrer"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6 sm:p-8">
                    <p className="text-xs font-medium text-indigo-700 dark:text-amber-300">
                      {card.data.eyebrow}
                    </p>
                    <h3 className="mt-2 text-xl font-bold text-slate-950 dark:text-white">
                      {card.data.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {card.data.description}
                    </p>
                    <ul className="mt-5 space-y-2.5 flex-1">
                      {card.data.points.map((pt) => (
                        <li
                          key={pt}
                          className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200"
                        >
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-amber-400" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-6 pt-4 border-t border-slate-200/80 dark:border-slate-800">
                      <Link
                        href="#pricing"
                        className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-300 px-5 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-white dark:hover:bg-[#151c36]"
                      >
                        <span>{card.data.cta}</span>
                        <DirectionalArrow className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* PRIMARY PACKAGE & PRICING SECTION */}
        <section id="pricing" className="py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl dark:text-white text-balance">
                {t.packageSection.sectionTitle}
              </h2>
              <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
                {t.packageSection.sectionSubtitle}
              </p>
            </div>

            {primaryProduct && (
              <div className="mt-10 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0e1428]">
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  {/* Showcase Image + Pricing Module */}
                  <div className="flex flex-col justify-between border-b border-slate-200 bg-slate-50/60 p-6 sm:p-8 lg:col-span-5 lg:border-b-0 lg:border-e dark:border-slate-800 dark:bg-[#131b35]">
                    <div>
                      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-900 dark:border-slate-700/70">
                        <Image
                          src={primaryProduct.imageUrl || '/images/package_showcase.jpg'}
                          alt={isRtl ? primaryProduct.titleFa : primaryProduct.titleEn}
                          fill
                          referrerPolicy="no-referrer"
                          className="object-cover"
                        />
                      </div>

                      <div className="mt-6">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {t.packageSection.priceLabel}
                        </p>

                        {primaryProduct.priceToman !== null && primaryProduct.priceToman > 0 ? (
                          <div className="mt-2">
                            <p className="font-mono-num text-3xl font-bold text-slate-950 dark:text-amber-300">
                              {formatToman(primaryProduct.priceToman, lang)}
                            </p>
                          </div>
                        ) : (
                          <div className="mt-3 rounded-xl border border-amber-300/80 bg-amber-50 p-4 dark:border-amber-500/30 dark:bg-amber-950/30">
                            <div className="flex items-start gap-2.5">
                              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300" />
                              <div>
                                <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                                  {t.packageSection.priceUnconfiguredTitle}
                                </p>
                                <p className="mt-1 text-xs leading-relaxed text-amber-800 dark:text-amber-300/90">
                                  {t.packageSection.priceUnconfiguredHint}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-6 space-y-3">
                      {primaryProduct.priceToman !== null && primaryProduct.priceToman > 0 ? (
                        <button
                          type="button"
                          onClick={() => addToCart(primaryProduct, 1)}
                          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 dark:bg-violet-600 dark:hover:bg-violet-500"
                        >
                          <ShoppingBag className="h-4 w-4" />
                          <span>{t.packageSection.addToCart}</span>
                        </button>
                      ) : (
                        <div className="space-y-2">
                          <button
                            type="button"
                            disabled
                            className="inline-flex h-12 w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-slate-200 px-5 text-sm font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                          >
                            <ShoppingBag className="h-4 w-4" />
                            <span>{t.packageSection.addToCart}</span>
                          </button>
                          <p className="text-center text-xs text-slate-500 dark:text-slate-400">
                            {t.packageSection.checkoutDisabledHint}
                          </p>
                          {user?.role === 'admin' && (
                            <Link
                              href="/admin?tab=products"
                              className="block text-center text-xs font-semibold text-indigo-600 underline underline-offset-4 dark:text-amber-300"
                            >
                              {t.packageSection.adminConfigureLink}
                            </Link>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Detailed Package Breakdown */}
                  <div className="p-6 sm:p-8 lg:col-span-7 lg:p-10">
                    <h3 className="text-2xl font-bold text-slate-950 dark:text-white">
                      {isRtl ? primaryProduct.titleFa : primaryProduct.titleEn}
                    </h3>
                    <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
                      {isRtl ? primaryProduct.descriptionFa : primaryProduct.descriptionEn}
                    </p>

                    <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2">
                      <div>
                        <h4 className="text-sm font-semibold text-slate-950 dark:text-white">
                          {t.packageSection.featuresLabel}
                        </h4>
                        <ul className="mt-3 space-y-2.5">
                          {(isRtl
                            ? primaryProduct.featuresFa
                            : primaryProduct.featuresEn
                          ).map((feat) => (
                            <li
                              key={feat}
                              className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300"
                            >
                              <Check className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-amber-400" />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="text-sm font-semibold text-slate-950 dark:text-white">
                          {t.packageSection.deliverablesLabel}
                        </h4>
                        <ul className="mt-3 space-y-2.5">
                          {(isRtl
                            ? primaryProduct.deliverablesFa
                            : primaryProduct.deliverablesEn
                          ).map((deliv) => (
                            <li
                              key={deliv}
                              className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300"
                            >
                              <Layers className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-violet-400" />
                              <span>{deliv}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="mt-8 border-t border-slate-200 pt-6 dark:border-slate-800">
                      <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {t.packageSection.audienceLabel}
                      </h4>
                      <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300">
                        {isRtl
                          ? primaryProduct.targetAudienceFa
                          : primaryProduct.targetAudienceEn}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Additional Admin-Published Products if created */}
            {extraProducts.length > 0 && (
              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {extraProducts.map((prod) => (
                  <div
                    key={prod.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0e1428]"
                  >
                    <div>
                      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-900">
                        <Image
                          src={prod.imageUrl || '/images/package_showcase.jpg'}
                          alt={isRtl ? prod.titleFa : prod.titleEn}
                          fill
                          referrerPolicy="no-referrer"
                          className="object-cover"
                        />
                      </div>
                      <h3 className="mt-4 text-lg font-bold text-slate-950 dark:text-white">
                        {isRtl ? prod.titleFa : prod.titleEn}
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                        {isRtl ? prod.shortDescFa : prod.shortDescEn}
                      </p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                      <span className="font-mono-num text-sm font-bold text-indigo-700 dark:text-amber-300">
                        {formatToman(prod.priceToman, lang)}
                      </span>
                      <button
                        type="button"
                        disabled={!prod.priceToman}
                        onClick={() => addToCart(prod, 1)}
                        className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-indigo-600 px-4 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 dark:bg-violet-600 dark:disabled:bg-slate-800"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        <span>{t.packageSection.addToCart}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section
          id="how-it-works"
          className="border-y border-slate-200/80 bg-blue-50/40 py-16 sm:py-20 dark:border-slate-800/80 dark:bg-[#0b1022]"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl dark:text-white text-balance">
                {t.workflow.sectionTitle}
              </h2>
              <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
                {t.workflow.sectionSubtitle}
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {initialSettings.workflowSteps.map((step) => (
                <div
                  key={step.stepNumber}
                  className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0e1428]"
                >
                  <p className="font-mono-num text-xs font-semibold text-indigo-600 dark:text-amber-400">
                    {t.workflow.stepPrefix} {formatNumber(step.stepNumber, lang)}
                  </p>
                  <h3 className="mt-2 text-base font-bold text-slate-950 dark:text-white">
                    {isRtl ? step.titleFa : step.titleEn}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {isRtl ? step.descriptionFa : step.descriptionEn}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FUTURE LEARNING & COURSES FOUNDATION */}
        {initialSettings.showCoursesSection && (
          <section id="courses" className="py-16 sm:py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="max-w-2xl">
                <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl dark:text-white text-balance">
                  {t.coursesSection.sectionTitle}
                </h2>
                <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
                  {t.coursesSection.sectionSubtitle}
                </p>
              </div>

              {initialCourses.length === 0 ? (
                <div className="mt-10 grid grid-cols-1 items-center gap-8 overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:grid-cols-12 dark:border-slate-800 dark:bg-[#0e1428]">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-slate-900 lg:col-span-5">
                    <Image
                      src="/images/course_foundation.jpg"
                      alt={t.coursesSection.emptyTitle}
                      fill
                      referrerPolicy="no-referrer"
                      className="object-cover"
                    />
                  </div>
                  <div className="lg:col-span-7">
                    <p className="text-xs font-semibold text-indigo-700 dark:text-amber-300">
                      {t.coursesSection.comingSoonBadge}
                    </p>
                    <h3 className="mt-2 text-xl font-bold text-slate-950 dark:text-white">
                      {t.coursesSection.emptyTitle}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {t.coursesSection.emptyDescription}
                    </p>
                    <ul className="mt-5 space-y-2.5">
                      {t.coursesSection.capabilities.map((cap) => (
                        <li
                          key={cap}
                          className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200"
                        >
                          <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-violet-400" />
                          <span>{cap}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {initialCourses.map((course) => (
                    <article
                      key={course.id}
                      className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0e1428]"
                    >
                      <div className="relative aspect-[4/3] w-full bg-slate-900">
                        <Image
                          src={course.coverImageUrl || '/images/course_foundation.jpg'}
                          alt={isRtl ? course.titleFa : course.titleEn}
                          fill
                          referrerPolicy="no-referrer"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex flex-1 flex-col p-6">
                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span>
                            {course.comingSoon
                              ? t.coursesSection.comingSoonBadge
                              : course.level}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-num">
                            {formatNumber(course.lessons?.length || 0, lang)}{' '}
                            {t.coursesSection.lessonsCount}
                          </span>
                        </div>
                        <h3 className="mt-2 text-lg font-bold text-slate-950 dark:text-white">
                          {isRtl ? course.titleFa : course.titleEn}
                        </h3>
                        <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {isRtl ? course.shortDescFa : course.shortDescEn}
                        </p>
                        <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
                          <span className="font-mono-num text-sm font-bold text-indigo-700 dark:text-amber-300">
                            {course.comingSoon
                              ? t.coursesSection.comingSoonBadge
                              : formatToman(course.priceToman, lang)}
                          </span>
                          <Link
                            href="/dashboard"
                            className="text-xs font-semibold text-indigo-600 hover:underline dark:text-violet-400"
                          >
                            {t.nav.dashboard}
                          </Link>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* FAQ SECTION */}
        {initialSettings.showFaqSection && (
          <section
            id="faq"
            className="border-t border-slate-200/80 bg-blue-50/40 py-16 sm:py-20 dark:border-slate-800/80 dark:bg-[#0b1022]"
          >
            <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
              <div className="text-center">
                <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl dark:text-white">
                  {t.faqSection.sectionTitle}
                </h2>
                <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
                  {t.faqSection.sectionSubtitle}
                </p>
              </div>

              <div className="mt-10 space-y-3">
                {initialFaqs.length === 0 ? (
                  <p className="text-center text-sm text-slate-500">{t.faqSection.empty}</p>
                ) : (
                  initialFaqs.map((faq) => {
                    const isOpen = openFaqId === faq.id;
                    return (
                      <div
                        key={faq.id}
                        className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0e1428]"
                      >
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start text-sm sm:text-base font-semibold text-slate-950 dark:text-white"
                        >
                          <span>{isRtl ? faq.questionFa : faq.questionEn}</span>
                          <ChevronDown
                            className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-150 ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <div className="border-t border-slate-200/70 px-5 py-4 text-sm leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-300">
                            {isRtl ? faq.answerFa : faq.answerEn}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </section>
        )}

        {/* ABOUT & CONTACT */}
        <section id="about" className="py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl dark:text-white">
                  {t.aboutSection.sectionTitle}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  {t.aboutSection.description}
                </p>

                <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {t.aboutSection.principles.map((p) => (
                    <div
                      key={p.title}
                      className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0e1428]"
                    >
                      <h3 className="text-sm font-bold text-slate-950 dark:text-white">
                        {p.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {p.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div
                id="contact"
                className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-5 dark:border-slate-800 dark:bg-[#0e1428]"
              >
                <h2 className="text-xl font-bold text-slate-950 dark:text-white">
                  {t.contactSection.sectionTitle}
                </h2>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  {t.contactSection.sectionSubtitle}
                </p>

                <dl className="mt-6 space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-amber-400" />
                    <div>
                      <dt className="text-xs text-slate-500 dark:text-slate-400">
                        {t.contactSection.emailLabel}
                      </dt>
                      <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100 break-all">
                        {initialSettings.contactEmail}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-amber-400" />
                    <div>
                      <dt className="text-xs text-slate-500 dark:text-slate-400">
                        {t.contactSection.phoneLabel}
                      </dt>
                      <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                        {initialSettings.contactPhonePlaceholder}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-amber-400" />
                    <div>
                      <dt className="text-xs text-slate-500 dark:text-slate-400">
                        {t.contactSection.addressLabel}
                      </dt>
                      <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                        {isRtl
                          ? initialSettings.contactAddressPlaceholderFa
                          : initialSettings.contactAddressPlaceholderEn}
                      </dd>
                    </div>
                  </div>
                </dl>

                <Link
                  href={user ? '/dashboard?tab=support' : '/auth'}
                  className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-lg border border-slate-300 px-4 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-white dark:hover:bg-[#151c36]"
                >
                  {t.contactSection.supportCta}
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="border-t border-slate-200/80 bg-indigo-950 py-14 text-white dark:border-slate-800 dark:bg-[#0d1226]">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-medium text-amber-300">
                <Sparkles className="h-4 w-4" />
                <span>{isRtl ? initialSettings.brandNameFa : initialSettings.brandNameEn}</span>
              </div>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl text-balance">
                {t.finalCta.title}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-300">
                {t.finalCta.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="#pricing"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-amber-400 px-6 text-sm font-bold text-slate-950 transition-colors hover:bg-amber-300 whitespace-nowrap"
              >
                <span>{t.finalCta.primary}</span>
                <DirectionalArrow className="h-4 w-4" />
              </Link>
              <Link
                href={user ? '/dashboard' : '/auth'}
                className="inline-flex h-12 items-center rounded-xl border border-white/25 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/10 whitespace-nowrap"
              >
                {user ? t.nav.dashboard : t.finalCta.secondary}
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter settings={initialSettings} />
    </div>
  );
}
