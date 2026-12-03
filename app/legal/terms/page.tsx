'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from '@/components/providers/app-providers';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { CartDrawer } from '@/components/cart/cart-drawer';

export default function TermsPage() {
  const { lang, t } = useApp();
  const isFa = lang === 'fa';

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <SiteHeader />
      <CartDrawer />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 dark:border-slate-800 dark:bg-[#0e1428]">
          <h1 className="text-2xl font-bold text-slate-950 dark:text-white">
            {t.footer.terms}
          </h1>
          <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {isFa ? (
              <>
                <p>
                  استفاده از خدمات پلتفرم طلایابان، ثبت سفارش برای پکیج‌های دیجیتال و دسترسی به دوره‌های آموزشی تابع قوانین جاری و شرایط مندرج در این صفحه است.
                </p>
                <p>
                  تمامی قیمت‌ها به تومان محاسبه شده و مبلغ نهایی سفارش پیش از انتقال به درگاه پرداخت توسط سرور بررسی می‌شود. دسترسی به خدمات پس از تایید رسمی تراکنش توسط سرور فعال می‌گردد.
                </p>
                <p>
                  مسئولیت صحت اطلاعات تماس و ایمیل ثبت‌شده جهت پیگیری سفارش‌ها و دریافت پشتیبانی بر عهده کاربر است.
                </p>
              </>
            ) : (
              <>
                <p>
                  Use of Talayaban services, digital business launch packages, and online course modules is governed by the terms outlined here.
                </p>
                <p>
                  All pricing is denominated in Toman and verified strictly on the server prior to payment initiation. Access to purchased products and enrollments activates only upon verified gateway settlement.
                </p>
                <p>
                  Customers are responsible for providing accurate contact details during registration and checkout for order fulfillment and support.
                </p>
              </>
            )}
          </div>
          <div className="mt-8">
            <Link
              href="/"
              className="text-sm font-semibold text-indigo-600 hover:underline dark:text-amber-300"
            >
              {t.nav.home}
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
