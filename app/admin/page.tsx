'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Activity,
  BarChart3,
  BookOpen,
  LayoutDashboard,
  Lock,
  Package,
  Settings,
  ShieldAlert,
  ShoppingCart,
  Tag,
  Users,
} from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { CartDrawer } from '@/components/cart/cart-drawer';
import {
  AdminOverviewAndReports,
  type AdminOverviewData,
} from '@/components/admin/admin-overview-reports';
import { AdminProductsPanel } from '@/components/admin/admin-products-panel';
import {
  AdminOrdersPanel,
  AdminUsersPanel,
  type AdminUserItem,
} from '@/components/admin/admin-orders-users-panel';
import {
  AdminCoursesPanel,
  AdminDiscountsPanel,
} from '@/components/admin/admin-courses-discounts-panel';
import { AdminSettingsAndSupportPanel } from '@/components/admin/admin-settings-panel';
import type {
  Course,
  CourseCategory,
  DiscountCode,
  FaqItem,
  Order,
  Product,
  ProductCategory,
  SiteSettings,
  SupportRequest,
} from '@/lib/types';

type AdminTab =
  | 'overview'
  | 'products'
  | 'orders'
  | 'users'
  | 'courses'
  | 'discounts'
  | 'reports'
  | 'settings'
  | 'logs';

function AdminConsoleInner() {
  const {
    t,
    user,
    hasAdmin,
    authLoading,
    apiFetch,
    setBearerToken,
    refreshSession,
    notify,
  } = useApp();
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<AdminTab>(
    (searchParams.get('tab') as AdminTab) || 'overview'
  );

  // One-time secure first-run admin bootstrap state
  const [bootName, setBootName] = useState('');
  const [bootEmail, setBootEmail] = useState('');
  const [bootPass, setBootPass] = useState('');
  const [bootErr, setBootErr] = useState<string | null>(null);
  const [booting, setBooting] = useState(false);

  const [overview, setOverview] = useState<
    (AdminOverviewData & { supportRequests: SupportRequest[] }) | null
  >(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [productCategories, setProductCategories] = useState<ProductCategory[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [courseCategories, setCourseCategories] = useState<CourseCategory[]>([]);
  const [discounts, setDiscounts] = useState<DiscountCode[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);

  const loadOverview = useCallback(
    async (from = '', to = '') => {
      const qs = new URLSearchParams();
      if (from) qs.set('from', from);
      if (to) qs.set('to', to);
      const res = await apiFetch(`/api/admin/overview?${qs.toString()}`);
      if (res.ok) setOverview(await res.json());
    },
    [apiFetch]
  );

  const loadProducts = useCallback(async () => {
    const res = await apiFetch('/api/admin/products');
    if (res.ok) {
      const data = await res.json();
      setProducts(data.products || []);
      setProductCategories(data.categories || []);
    }
  }, [apiFetch]);

  const loadOrders = useCallback(
    async (q = '', paymentStatus = 'all') => {
      const qs = new URLSearchParams();
      if (q) qs.set('q', q);
      if (paymentStatus) qs.set('paymentStatus', paymentStatus);
      const res = await apiFetch(`/api/admin/orders?${qs.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
      }
    },
    [apiFetch]
  );

  const loadUsers = useCallback(
    async (q = '') => {
      const qs = q ? `?q=${encodeURIComponent(q)}` : '';
      const res = await apiFetch(`/api/admin/users${qs}`);
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
      }
    },
    [apiFetch]
  );

  const loadCourses = useCallback(async () => {
    const res = await apiFetch('/api/admin/courses');
    if (res.ok) {
      const data = await res.json();
      setCourses(data.courses || []);
      setCourseCategories(data.categories || []);
    }
  }, [apiFetch]);

  const loadDiscounts = useCallback(async () => {
    const res = await apiFetch('/api/admin/discounts');
    if (res.ok) {
      const data = await res.json();
      setDiscounts(data.discounts || []);
    }
  }, [apiFetch]);

  const loadSettings = useCallback(async () => {
    const res = await apiFetch('/api/admin/settings');
    if (res.ok) {
      const data = await res.json();
      setSettings(data.settings);
      setFaqs(data.faqs || []);
    }
  }, [apiFetch]);

  const loadAll = useCallback(async () => {
    await Promise.all([
      loadOverview(),
      loadProducts(),
      loadOrders(),
      loadUsers(),
      loadCourses(),
      loadDiscounts(),
      loadSettings(),
    ]);
  }, [
    loadOverview,
    loadProducts,
    loadOrders,
    loadUsers,
    loadCourses,
    loadDiscounts,
    loadSettings,
  ]);

  useEffect(() => {
    if (user?.role === 'admin') {
      queueMicrotask(() => {
        void loadAll();
      });
    }
  }, [user, loadAll]);

  async function handleBootstrapAdmin(e: React.FormEvent) {
    e.preventDefault();
    setBootErr(null);
    setBooting(true);
    try {
      const res = await apiFetch('/api/auth/admin-bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: bootName,
          email: bootEmail,
          password: bootPass,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBootErr(data.error || t.common.errorGeneric);
        return;
      }
      if (data.token) setBearerToken(data.token);
      await refreshSession();
      notify(t.common.savedSuccess, 'success');
    } finally {
      setBooting(false);
    }
  }

  if (authLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0e1428]" />
      </div>
    );
  }

  // Secure inline first-run admin bootstrap when no admin exists yet
  if (!hasAdmin) {
    return (
      <div className="mx-auto max-w-md px-4 py-12">
        <form
          onSubmit={handleBootstrapAdmin}
          className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-4 dark:border-slate-800 dark:bg-[#0e1428]"
        >
          <h1 className="text-xl font-bold text-slate-950 dark:text-white">
            {t.admin.bootstrapTitle}
          </h1>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {t.admin.bootstrapSubtitle}
          </p>
          {bootErr && (
            <div className="rounded-lg border border-red-300 bg-red-50 p-3 text-xs text-red-800 dark:border-red-900 dark:bg-red-950/60 dark:text-red-200">
              {bootErr}
            </div>
          )}
          <input
            type="text"
            required
            minLength={2}
            value={bootName}
            onChange={(e) => setBootName(e.target.value)}
            placeholder={t.auth.fullName}
            className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
          />
          <input
            type="email"
            required
            dir="ltr"
            value={bootEmail}
            onChange={(e) => setBootEmail(e.target.value)}
            placeholder={t.auth.email}
            className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
          />
          <input
            type="password"
            required
            minLength={10}
            dir="ltr"
            value={bootPass}
            onChange={(e) => setBootPass(e.target.value)}
            placeholder={`${t.auth.password} (min 10 chars)`}
            className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
          />
          <button
            type="submit"
            disabled={booting}
            className="h-11 w-full rounded-lg bg-indigo-600 text-sm font-semibold text-white dark:bg-violet-600"
          >
            {booting ? t.common.loading : t.admin.bootstrapCta}
          </button>
        </form>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-[#0e1428]">
          <Lock className="mx-auto h-8 w-8 text-indigo-600 dark:text-amber-400" />
          <h1 className="mt-4 text-lg font-bold">{t.admin.title}</h1>
          <Link
            href="/auth?next=/admin"
            className="mt-5 inline-flex h-11 items-center rounded-lg bg-indigo-600 px-6 text-sm font-semibold text-white dark:bg-violet-600"
          >
            {t.nav.login}
          </Link>
        </div>
      </div>
    );
  }

  if (user.role !== 'admin') {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="rounded-2xl border border-red-300 bg-white p-8 dark:border-red-900/60 dark:bg-[#0e1428]">
          <ShieldAlert className="mx-auto h-8 w-8 text-red-600 dark:text-red-400" />
          <h1 className="mt-4 text-lg font-bold">403 — Restricted Administrator Console</h1>
          <Link
            href="/dashboard"
            className="mt-5 inline-flex h-11 items-center rounded-lg bg-indigo-600 px-6 text-sm font-semibold text-white dark:bg-violet-600"
          >
            {t.nav.dashboard}
          </Link>
        </div>
      </div>
    );
  }

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: t.admin.nav.overview, icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'products', label: t.admin.nav.products, icon: <Package className="h-4 w-4" /> },
    { id: 'orders', label: t.admin.nav.orders, icon: <ShoppingCart className="h-4 w-4" /> },
    { id: 'users', label: t.admin.nav.users, icon: <Users className="h-4 w-4" /> },
    { id: 'courses', label: t.admin.nav.courses, icon: <BookOpen className="h-4 w-4" /> },
    { id: 'discounts', label: t.admin.nav.discounts, icon: <Tag className="h-4 w-4" /> },
    { id: 'reports', label: t.admin.nav.reports, icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'settings', label: t.admin.nav.settings, icon: <Settings className="h-4 w-4" /> },
    { id: 'logs', label: t.admin.nav.logs, icon: <Activity className="h-4 w-4" /> },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        <aside className="lg:w-64 shrink-0">
          <div className="rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#0e1428]">
            <p className="hidden lg:block px-3 pb-3 mb-2 border-b border-slate-200 text-sm font-bold dark:border-slate-800">
              {t.admin.title}
            </p>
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

        <div className="min-w-0 flex-1">
          {(tab === 'overview' || tab === 'reports' || tab === 'logs') && overview && (
            <AdminOverviewAndReports
              mode={tab}
              data={overview}
              onFilterDates={(f, toDate) => loadOverview(f, toDate)}
            />
          )}

          {tab === 'products' && (
            <AdminProductsPanel
              products={products}
              categories={productCategories}
              onReload={loadProducts}
            />
          )}

          {tab === 'orders' && (
            <AdminOrdersPanel orders={orders} onReload={loadOrders} />
          )}

          {tab === 'users' && (
            <AdminUsersPanel users={users} onReload={loadUsers} />
          )}

          {tab === 'courses' && (
            <AdminCoursesPanel
              courses={courses}
              categories={courseCategories}
              onReload={loadCourses}
            />
          )}

          {tab === 'discounts' && (
            <AdminDiscountsPanel discounts={discounts} onReload={loadDiscounts} />
          )}

          {tab === 'settings' && settings && (
            <AdminSettingsAndSupportPanel
              settings={settings}
              faqs={faqs}
              supportRequests={overview?.supportRequests || []}
              onReload={async () => {
                await Promise.all([loadSettings(), loadOverview()]);
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <SiteHeader />
      <CartDrawer />
      <main className="flex-1">
        <Suspense fallback={<div className="mx-auto max-w-6xl p-8 h-72" />}>
          <AdminConsoleInner />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
