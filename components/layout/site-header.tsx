'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Globe,
  Menu,
  Moon,
  ShoppingBag,
  Sun,
  User,
  X,
  ShieldCheck,
  LogOut,
} from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { formatNumber } from '@/lib/format';
import type { SiteSettings } from '@/lib/types';

export function SiteHeader({ settings }: { settings?: SiteSettings }) {
  const {
    lang,
    setLang,
    t,
    resolvedTheme,
    toggleTheme,
    user,
    logout,
    cart,
    setCartOpen,
  } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const brandName =
    lang === 'fa'
      ? settings?.brandNameFa || 'طلایابان'
      : settings?.brandNameEn || 'Talayaban';

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const navLinks = [
    { href: '/#services', label: t.nav.services },
    { href: '/#pricing', label: t.nav.pricing },
    { href: '/#how-it-works', label: t.nav.howItWorks },
    { href: '/#courses', label: t.nav.courses },
    { href: '/#about', label: t.nav.about },
    { href: '/#contact', label: t.nav.contact },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#070b19]/85">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Clean single-element brand wordmark */}
          <Link
            href="/"
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-950 dark:text-white whitespace-nowrap shrink-0"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-xs font-bold text-white dark:bg-violet-600">
              {lang === 'fa' ? 'ط' : 'T'}
            </span>
            <span>{brandName}</span>
          </Link>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="whitespace-nowrap shrink-0 transition-colors hover:text-indigo-700 dark:hover:text-amber-300"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Zone 3: Essential utility triggers + Primary Action */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setLang(lang === 'fa' ? 'en' : 'fa')}
              aria-label={t.language.switchLabel}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-[#0e1428] dark:text-slate-200 dark:hover:bg-[#151c36] whitespace-nowrap shrink-0"
            >
              <Globe className="h-4 w-4 text-indigo-600 dark:text-amber-400" />
              <span>{lang === 'fa' ? 'EN' : 'فا'}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={t.theme.toggleLabel}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-[#0e1428] dark:text-slate-200 dark:hover:bg-[#151c36] shrink-0"
            >
              {resolvedTheme === 'dark' ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-indigo-600" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={t.nav.cart}
              className="relative inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-[#0e1428] dark:text-slate-200 dark:hover:bg-[#151c36] shrink-0"
            >
              <ShoppingBag className="h-4 w-4" />
              {cartCount > 0 && (
                <span className="font-mono-num text-xs font-semibold text-indigo-600 dark:text-amber-400">
                  {formatNumber(cartCount, lang)}
                </span>
              )}
            </button>

            <div className="hidden sm:flex items-center gap-2 shrink-0">
              {user ? (
                <>
                  {user.role === 'admin' && (
                    <Link
                      href="/admin"
                      className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 text-xs font-semibold text-amber-800 dark:text-amber-300 whitespace-nowrap shrink-0"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      <span>{t.nav.admin}</span>
                    </Link>
                  )}
                  <Link
                    href="/dashboard"
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-indigo-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 dark:bg-violet-600 dark:hover:bg-violet-500 whitespace-nowrap shrink-0"
                  >
                    <User className="h-4 w-4" />
                    <span>{t.nav.dashboard}</span>
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href="/auth"
                    className="inline-flex h-10 items-center px-3 text-xs font-medium text-slate-700 hover:text-slate-950 dark:text-slate-200 dark:hover:text-white whitespace-nowrap shrink-0"
                  >
                    {t.nav.login}
                  </Link>
                  <Link
                    href="/#pricing"
                    className="inline-flex h-10 items-center rounded-lg bg-indigo-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 dark:bg-violet-600 dark:hover:bg-violet-500 whitespace-nowrap shrink-0"
                  >
                    {t.nav.getStarted}
                  </Link>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Menu"
              className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-[#0e1428] dark:text-slate-200 shrink-0"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="fixed inset-y-0 start-0 z-10 flex w-72 max-w-[85vw] flex-col border-e border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-[#0e1428]">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <span className="text-base font-bold text-slate-950 dark:text-white">
                {brandName}
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                aria-label={t.common.close}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex flex-col gap-1 py-4 flex-1 overflow-y-auto">
              <Link
                href="/"
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-[#151c36]"
              >
                {t.nav.home}
              </Link>
              {navLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-[#151c36]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="border-t border-slate-200 pt-4 flex flex-col gap-2 dark:border-slate-800">
              {user ? (
                <>
                  <Link
                    href="/dashboard"
                    onClick={() => setDrawerOpen(false)}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white dark:bg-violet-600"
                  >
                    <User className="h-4 w-4" />
                    <span>{t.nav.dashboard}</span>
                  </Link>
                  {user.role === 'admin' && (
                    <Link
                      href="/admin"
                      onClick={() => setDrawerOpen(false)}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 text-sm font-semibold text-amber-700 dark:text-amber-300"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      <span>{t.nav.admin}</span>
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={async () => {
                      await logout();
                      setDrawerOpen(false);
                    }}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>{t.nav.logout}</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/auth"
                    onClick={() => setDrawerOpen(false)}
                    className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-800 dark:border-slate-700 dark:text-slate-100"
                  >
                    {t.nav.login}
                  </Link>
                  <Link
                    href="/#pricing"
                    onClick={() => setDrawerOpen(false)}
                    className="inline-flex h-11 items-center justify-center rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white dark:bg-violet-600"
                  >
                    {t.nav.getStarted}
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
