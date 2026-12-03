'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from '@/components/providers/app-providers';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { CartDrawer } from '@/components/cart/cart-drawer';

export default function PrivacyPolicyPage() {
  const { lang, t } = useApp();
  const isFa = lang === 'fa';

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <SiteHeader />
      <CartDrawer />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 dark:border-slate-800 dark:bg-[#0e1428]">
          <h1 className="text-2xl font-bold text-slate-950 dark:text-white">
            {t.footer.privacy}
          </h1>
          <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {isFa ? (
              <>
                <p>
                  پلتفرم طلایابان متعهد به حفاظت از اطلاعات حساب کاربری، سفارش‌ها و حریم خصوصی کاربران است.
                </p>
                <p>
                  اطلاعات ثبت‌نامی شامل نام، ایمیل و شماره موبایل صرفاً برای ایجاد حساب، پردازش سفارش‌ها، تایید پرداخت و پشتیبانی فنی نگهداری می‌شوند.
                </p>
                <p>
                  رمزهای عبور هرگز به‌صورت متن خام ذخیره نمی‌شوند و با الگوریتم رمزنگاری سمت سرور محافظت می‌گردند. تراکنش‌های بانکی منحصراً در درگاه پرداخت رسمی و با تایید سمت سرور انجام می‌شوند.
                </p>
              </>
            ) : (
              <>
                <p>
                  Talayaban is committed to protecting customer account information, order records, and personal privacy.
                </p>
                <p>
                  Registration and checkout details (name, email, mobile number) are collected strictly to manage accounts, fulfill orders, verify payments, and deliver customer support.
                </p>
                <p>
                  Passwords are never stored in plain text and are hashed server-side. Payment verification runs strictly server-side through the configured gateway adapter.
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
