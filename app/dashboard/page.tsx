'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import {
  BookOpen,
  CheckCircle2,
  CreditCard,
  LayoutDashboard,
  LifeBuoy,
  Lock,
  Package,
  ShoppingBag,
  User as UserIcon,
} from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { CartDrawer } from '@/components/cart/cart-drawer';
import { formatDate, formatNumber, formatToman, safeUrl } from '@/lib/format';
import type { Enrollment, Order, Product, SupportRequest } from '@/lib/types';

type DashboardTab = 'overview' | 'orders' | 'products' | 'courses' | 'profile' | 'support';

function DashboardInner() {
  const {
    lang,
    t,
    user,
    authLoading,
    apiFetch,
    refreshSession,
    notify,
    setLang,
    setTheme,
  } = useApp();
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get('tab') as DashboardTab) || 'overview';
  const [tab, setTab] = useState<DashboardTab>(initialTab);

  const [loadingData, setLoadingData] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [purchasedProducts, setPurchasedProducts] = useState<Product[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [supportRequests, setSupportRequests] = useState<SupportRequest[]>([]);

  // Profile form state
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [prefLang, setPrefLang] = useState<'fa' | 'en'>(lang);
  const [prefTheme, setPrefTheme] = useState<'light' | 'dark' | 'system'>('system');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // Support form state
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [verifyTokenPreview, setVerifyTokenPreview] = useState<string | null>(null);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  const isRtl = lang === 'fa';

  const loadCustomerData = useCallback(async () => {
    if (!user) return;
    setLoadingData(true);
    try {
      const res = await apiFetch('/api/customer/overview');
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
        setPurchasedProducts(data.purchasedProducts || []);
        setEnrollments(data.enrollments || []);
        setSupportRequests(data.supportRequests || []);
      }
    } finally {
      setLoadingData(false);
    }
  }, [apiFetch, user]);

  useEffect(() => {
    if (!user) return;
    queueMicrotask(() => {
      setFullName(user.fullName);
      setMobile(user.mobile || '');
      setPrefLang(user.preferredLanguage);
      setPrefTheme(user.preferredTheme);
      void loadCustomerData();
    });
  }, [user, loadCustomerData]);

  async function handleRequestVerify() {
    const res = await apiFetch('/api/auth/verify-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestNew: true }),
    });
    const data = await res.json();
    if (data.verificationPreviewToken) {
      setVerifyTokenPreview(data.verificationPreviewToken);
    } else if (data.alreadyVerified) {
      await refreshSession();
    }
  }

  async function handleConfirmVerify() {
    if (!verifyTokenPreview) return;
    const res = await apiFetch('/api/auth/verify-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: verifyTokenPreview }),
    });
    if (res.ok) {
      setVerifyTokenPreview(null);
      await refreshSession();
      notify(t.auth.verifySuccess, 'success');
    }
  }

  async function handleRetryOrderPayment(orderId: string) {
    const res = await apiFetch('/api/payments/zarinpal/initiate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId }),
    });
    const data = await res.json();
    if (res.ok && data.configured && data.redirectUrl) {
      window.location.assign(data.redirectUrl);
      return;
    }
    notify(
      isRtl
        ? 'درگاه پرداخت تجاری در تنظیمات سرور پیکربندی نشده است.'
        : 'Production payment gateway is not configured on the server.',
      'error'
    );
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiFetch('/api/account/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName,
        mobile: mobile.trim(),
        preferredLanguage: prefLang,
        preferredTheme: prefTheme,
      }),
    });
    if (!res.ok) {
      notify(t.common.errorGeneric, 'error');
      return;
    }
    setLang(prefLang);
    setTheme(prefTheme);
    await refreshSession();
    notify(t.common.savedSuccess, 'success');
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiFetch('/api/account/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    if (!res.ok) {
      notify(t.auth.errors.INVALID_CREDENTIALS, 'error');
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    notify(t.auth.resetSuccess, 'success');
  }

  async function handleSubmitSupport(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiFetch('/api/customer/support', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subject, message }),
    });
    if (!res.ok) {
      notify(t.common.errorGeneric, 'error');
      return;
    }
    setSubject('');
    setMessage('');
    await loadCustomerData();
    notify(t.common.savedSuccess, 'success');
  }

  async function handleToggleLesson(courseId: string, lessonId: string, completed: boolean) {
    const res = await apiFetch('/api/customer/courses/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId, lessonId, completed }),
    });
    if (res.ok) {
      await loadCustomerData();
    }
  }

  if (authLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0e1428]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-[#0e1428]">
          <Lock className="mx-auto h-8 w-8 text-indigo-600 dark:text-amber-400" />
          <h1 className="mt-4 text-lg font-bold text-slate-950 dark:text-white">
            {t.checkout.loginRequired}
          </h1>
          <Link
            href="/auth?next=/dashboard"
            className="mt-5 inline-flex h-11 items-center rounded-lg bg-indigo-600 px-6 text-sm font-semibold text-white dark:bg-violet-600"
          >
            {t.nav.login}
          </Link>
        </div>
      </div>
    );
  }

  const navItems: { id: DashboardTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: t.dashboard.nav.overview, icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'orders', label: t.dashboard.nav.orders, icon: <ShoppingBag className="h-4 w-4" /> },
    { id: 'products', label: t.dashboard.nav.products, icon: <Package className="h-4 w-4" /> },
    { id: 'courses', label: t.dashboard.nav.courses, icon: <BookOpen className="h-4 w-4" /> },
    { id: 'profile', label: t.dashboard.nav.profile, icon: <UserIcon className="h-4 w-4" /> },
    { id: 'support', label: t.dashboard.nav.support, icon: <LifeBuoy className="h-4 w-4" /> },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Sidebar / Mobile Scrollable Tabs */}
        <aside className="lg:w-64 shrink-0">
          <div className="rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#0e1428]">
            <div className="hidden lg:block px-3 pb-3 mb-2 border-b border-slate-200 dark:border-slate-800">
              <p className="text-sm font-bold text-slate-950 dark:text-white truncate">
                {user.fullName}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
            </div>
            <nav className="flex flex-row gap-1 overflow-x-auto lg:flex-col">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    tab === item.id
                      ? 'bg-indigo-600 text-white dark:bg-violet-600'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#151c36]'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main Viewport */}
        <div className="min-w-0 flex-1 space-y-6">
          {!user.emailVerified && (
            <div className="flex flex-col gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-amber-600/40 dark:bg-amber-950/30">
              <p className="text-xs sm:text-sm font-medium text-amber-900 dark:text-amber-200">
                {t.auth.verifyBannerTitle}
              </p>
              {verifyTokenPreview ? (
                <button
                  type="button"
                  onClick={handleConfirmVerify}
                  className="inline-flex h-9 items-center rounded-lg bg-amber-600 px-4 text-xs font-semibold text-white shrink-0"
                >
                  {t.auth.verifyBannerAction}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleRequestVerify}
                  className="inline-flex h-9 items-center rounded-lg border border-amber-400 px-4 text-xs font-semibold text-amber-900 dark:text-amber-200 shrink-0"
                >
                  {t.auth.verifyBannerAction}
                </button>
              )}
            </div>
          )}

          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0e1428]">
                <h1 className="text-xl font-bold text-slate-950 dark:text-white">
                  {t.dashboard.welcome}، {user.fullName}
                </h1>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t.dashboard.accountStatus}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-950 dark:text-white">
                      {user.emailVerified ? t.dashboard.verified : t.dashboard.unverified}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t.dashboard.nav.orders}
                    </p>
                    <p className="mt-1 font-mono-num text-lg font-bold text-slate-950 dark:text-white">
                      {formatNumber(orders.length, lang)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t.dashboard.nav.products}
                    </p>
                    <p className="mt-1 font-mono-num text-lg font-bold text-slate-950 dark:text-white">
                      {formatNumber(purchasedProducts.length, lang)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0e1428]">
                <h2 className="text-base font-bold text-slate-950 dark:text-white">
                  {t.dashboard.recentOrders}
                </h2>
                {loadingData ? (
                  <div className="mt-4 h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-[#131b35]" />
                ) : orders.length === 0 ? (
                  <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                    {t.dashboard.noOrders}
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {orders.slice(0, 5).map((ord) => (
                      <div
                        key={ord.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 text-sm dark:border-slate-800"
                      >
                        <div>
                          <p className="font-mono-num font-semibold">{ord.orderNumber}</p>
                          <p className="text-xs text-slate-500">{formatDate(ord.createdAt, lang)}</p>
                        </div>
                        <div className="text-end">
                          <p className="font-mono-num font-semibold">
                            {formatToman(ord.totalToman, lang)}
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-300">
                            {t.status.payment[ord.paymentStatus]}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0e1428]">
              <h1 className="text-lg font-bold text-slate-950 dark:text-white">
                {t.dashboard.nav.orders}
              </h1>
              {orders.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">{t.dashboard.noOrders}</p>
              ) : (
                <div className="mt-5 space-y-4">
                  {orders.map((ord) => {
                    const expanded = expandedOrderId === ord.id;
                    return (
                      <div
                        key={ord.id}
                        className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <div>
                            <p className="font-mono-num text-sm font-bold text-slate-950 dark:text-white">
                              {ord.orderNumber}
                            </p>
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                              {formatDate(ord.createdAt, lang, true)} ·{' '}
                              {t.status.payment[ord.paymentStatus]} ·{' '}
                              {t.status.fulfillment[ord.fulfillmentStatus]}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-mono-num text-sm font-bold text-indigo-700 dark:text-amber-300">
                              {formatToman(ord.totalToman, lang)}
                            </span>
                            <button
                              type="button"
                              onClick={() => setExpandedOrderId(expanded ? null : ord.id)}
                              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium dark:border-slate-700"
                            >
                              {expanded ? t.common.close : isRtl ? 'جزئیات' : 'Details'}
                            </button>
                          </div>
                        </div>

                        {expanded && (
                          <div className="mt-4 border-t border-slate-200 pt-4 text-xs space-y-2 dark:border-slate-800">
                            {ord.items?.map((item) => (
                              <div key={item.id} className="flex justify-between">
                                <span>
                                  {isRtl ? item.titleSnapshotFa : item.titleSnapshotEn} ×{' '}
                                  {formatNumber(item.quantity, lang)}
                                </span>
                                <span className="font-mono-num">
                                  {formatToman(item.lineTotalToman, lang)}
                                </span>
                              </div>
                            ))}
                            {ord.latestPayment?.refId && (
                              <p className="font-mono-num text-emerald-700 dark:text-emerald-400">
                                {t.paymentResult.refId}: {ord.latestPayment.refId}
                              </p>
                            )}
                            {ord.paymentStatus !== 'paid' && ord.paymentStatus !== 'refunded' && (
                              <button
                                type="button"
                                onClick={() => handleRetryOrderPayment(ord.id)}
                                className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white dark:bg-violet-600"
                              >
                                <CreditCard className="h-3.5 w-3.5" />
                                <span>{t.checkout.retryPayment}</span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === 'products' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0e1428]">
              <h1 className="text-lg font-bold text-slate-950 dark:text-white">
                {t.dashboard.nav.products}
              </h1>
              {purchasedProducts.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                  {t.dashboard.noProducts}
                </p>
              ) : (
                <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                  {purchasedProducts.map((prod) => (
                    <div
                      key={prod.id}
                      className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                    >
                      <div className="flex gap-4">
                        <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                          <Image
                            src={prod.imageUrl || '/images/package_showcase.jpg'}
                            alt={isRtl ? prod.titleFa : prod.titleEn}
                            fill
                            referrerPolicy="no-referrer"
                            className="object-cover"
                          />
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-950 dark:text-white">
                            {isRtl ? prod.titleFa : prod.titleEn}
                          </h3>
                          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                            {isRtl ? prod.shortDescFa : prod.shortDescEn}
                          </p>
                        </div>
                      </div>
                      <ul className="mt-4 space-y-1.5 border-t border-slate-200 pt-3 text-xs dark:border-slate-800">
                        {(isRtl ? prod.deliverablesFa : prod.deliverablesEn).map((d) => (
                          <li key={d} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                            <span>{d}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'courses' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0e1428]">
              <h1 className="text-lg font-bold text-slate-950 dark:text-white">
                {t.dashboard.nav.courses}
              </h1>
              {enrollments.length === 0 ? (
                <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
                  <BookOpen className="mx-auto h-8 w-8 text-indigo-600 dark:text-amber-400" />
                  <h2 className="mt-3 text-base font-semibold text-slate-950 dark:text-white">
                    {t.dashboard.noCoursesTitle}
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
                    {t.dashboard.noCoursesDesc}
                  </p>
                </div>
              ) : (
                <div className="mt-5 space-y-6">
                  {enrollments.map((enr) => {
                    const course = enr.course;
                    if (!course) return null;
                    const lessons = course.lessons || [];
                    const completedCount = enr.completedLessonIds?.length || 0;
                    const pct = lessons.length
                      ? Math.round((completedCount / lessons.length) * 100)
                      : 0;

                    return (
                      <div
                        key={enr.id}
                        className="rounded-xl border border-slate-200 p-5 dark:border-slate-800"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h2 className="text-base font-bold text-slate-950 dark:text-white">
                            {isRtl ? course.titleFa : course.titleEn}
                          </h2>
                          <span className="font-mono-num text-xs font-semibold text-indigo-600 dark:text-amber-300">
                            {formatNumber(pct, lang)}%
                          </span>
                        </div>

                        <div className="mt-4 space-y-2.5">
                          {lessons.map((lesson) => {
                            const done = enr.completedLessonIds?.includes(lesson.id) || false;
                            const videoHref = safeUrl(lesson.videoUrl);
                            return (
                              <div
                                key={lesson.id}
                                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200/80 p-3 text-sm dark:border-slate-800"
                              >
                                <label className="flex items-center gap-2.5 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={done}
                                    onChange={(e) =>
                                      handleToggleLesson(course.id, lesson.id, e.target.checked)
                                    }
                                    className="h-4 w-4 rounded"
                                  />
                                  <span>{isRtl ? lesson.titleFa : lesson.titleEn}</span>
                                </label>
                                {videoHref && (
                                  <a
                                    href={videoHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs font-semibold text-indigo-600 underline dark:text-amber-300"
                                  >
                                    {isRtl ? 'مشاهده درس' : 'Open Lesson'}
                                  </a>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === 'profile' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <form
                onSubmit={handleSaveProfile}
                className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-[#0e1428]"
              >
                <h1 className="text-lg font-bold text-slate-950 dark:text-white">
                  {t.dashboard.nav.profile}
                </h1>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                    {t.auth.fullName}
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                    {t.auth.mobile}
                  </label>
                  <input
                    type="tel"
                    dir="ltr"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono-num text-sm dark:border-slate-700 dark:bg-[#131b35]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                      {t.language.switchLabel}
                    </label>
                    <select
                      value={prefLang}
                      onChange={(e) => setPrefLang(e.target.value as 'fa' | 'en')}
                      className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm dark:border-slate-700 dark:bg-[#131b35]"
                    >
                      <option value="fa">{t.language.fa}</option>
                      <option value="en">{t.language.en}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                      {t.theme.toggleLabel}
                    </label>
                    <select
                      value={prefTheme}
                      onChange={(e) =>
                        setPrefTheme(e.target.value as 'light' | 'dark' | 'system')
                      }
                      className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm dark:border-slate-700 dark:bg-[#131b35]"
                    >
                      <option value="system">System</option>
                      <option value="light">{t.theme.light}</option>
                      <option value="dark">{t.theme.dark}</option>
                    </select>
                  </div>
                </div>
                <button
                  type="submit"
                  className="inline-flex h-10 items-center rounded-lg bg-indigo-600 px-5 text-sm font-semibold text-white dark:bg-violet-600"
                >
                  {t.dashboard.saveProfile}
                </button>
              </form>

              <form
                onSubmit={handleChangePassword}
                className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-[#0e1428]"
              >
                <h2 className="text-lg font-bold text-slate-950 dark:text-white">
                  {t.dashboard.changePasswordTitle}
                </h2>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                    {t.dashboard.currentPassword}
                  </label>
                  <input
                    type="password"
                    required
                    dir="ltr"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                    {t.dashboard.newPassword}
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    dir="ltr"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex h-10 items-center rounded-lg border border-slate-300 px-5 text-sm font-semibold dark:border-slate-700"
                >
                  {t.dashboard.updatePassword}
                </button>
              </form>
            </div>
          )}

          {tab === 'support' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSubmitSupport}
                className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-[#0e1428]"
              >
                <h1 className="text-lg font-bold text-slate-950 dark:text-white">
                  {t.dashboard.supportTitle}
                </h1>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                    {t.dashboard.supportSubject}
                  </label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                    {t.dashboard.supportMessage}
                  </label>
                  <textarea
                    rows={4}
                    required
                    minLength={10}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex h-10 items-center rounded-lg bg-indigo-600 px-5 text-sm font-semibold text-white dark:bg-violet-600"
                >
                  {t.dashboard.sendSupport}
                </button>
              </form>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0e1428]">
                <h2 className="text-base font-bold text-slate-950 dark:text-white">
                  {t.dashboard.nav.support}
                </h2>
                {supportRequests.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-500">{t.dashboard.noSupportRequests}</p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {supportRequests.map((req) => (
                      <div
                        key={req.id}
                        className="rounded-xl border border-slate-200 p-4 text-sm dark:border-slate-800"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-semibold text-slate-950 dark:text-white">
                            {req.subject}
                          </h3>
                          <span className="text-xs text-slate-500">
                            {t.status.support[req.status]} · {formatDate(req.createdAt, lang)}
                          </span>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {req.message}
                        </p>
                        {req.adminReply && (
                          <div className="mt-3 rounded-lg bg-slate-50 p-3 text-xs dark:bg-[#131b35]">
                            {req.adminReply}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <SiteHeader />
      <CartDrawer />
      <main className="flex-1">
        <Suspense fallback={<div className="mx-auto max-w-6xl p-8 h-72" />}>
          <DashboardInner />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
