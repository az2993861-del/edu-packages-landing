'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from '@/components/providers/app-providers';
import { safeUrl } from '@/lib/format';
import type { SiteSettings } from '@/lib/types';

export function SiteFooter({ settings }: { settings?: SiteSettings }) {
  const { lang, t } = useApp();

  const brandName =
    lang === 'fa'
      ? settings?.brandNameFa || 'طلایابان'
      : settings?.brandNameEn || 'Talayaban';
  const footerNote =
    lang === 'fa'
      ? settings?.footerNoteFa || ''
      : settings?.footerNoteEn || '';
  const address =
    lang === 'fa'
      ? settings?.contactAddressPlaceholderFa
      : settings?.contactAddressPlaceholderEn;

  const socials = [
    { label: 'Telegram', url: safeUrl(settings?.socialTelegram) },
    { label: 'Instagram', url: safeUrl(settings?.socialInstagram) },
    { label: 'LinkedIn', url: safeUrl(settings?.socialLinkedin) },
  ].filter((s) => Boolean(s.url));

  return (
    <footer className="border-t border-slate-200 bg-white text-slate-600 dark:border-slate-800/80 dark:bg-[#070b19] dark:text-slate-400">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-base font-bold text-slate-950 dark:text-white">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-indigo-600 text-xs font-bold text-white dark:bg-violet-600">
                {lang === 'fa' ? 'ط' : 'T'}
              </span>
              <span>{brandName}</span>
            </div>
            <p className="text-sm leading-relaxed">{footerNote}</p>
            {socials.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-1 text-xs">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.url!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-slate-300 underline-offset-4 hover:text-slate-950 dark:decoration-slate-700 dark:hover:text-white"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-950 dark:text-white">
              {t.footer.navigationTitle}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/#services" className="hover:text-slate-950 dark:hover:text-white">
                  {t.nav.services}
                </Link>
              </li>
              <li>
                <Link href="/#pricing" className="hover:text-slate-950 dark:hover:text-white">
                  {t.nav.pricing}
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="hover:text-slate-950 dark:hover:text-white">
                  {t.nav.howItWorks}
                </Link>
              </li>
              <li>
                <Link href="/#courses" className="hover:text-slate-950 dark:hover:text-white">
                  {t.nav.courses}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-950 dark:text-white">
              {t.footer.legalTitle}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/legal/privacy" className="hover:text-slate-950 dark:hover:text-white">
                  {t.footer.privacy}
                </Link>
              </li>
              <li>
                <Link href="/legal/terms" className="hover:text-slate-950 dark:hover:text-white">
                  {t.footer.terms}
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-slate-950 dark:hover:text-white">
                  {t.nav.dashboard}
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-slate-950 dark:hover:text-white">
                  {t.nav.admin}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-950 dark:text-white">
              {t.footer.contactTitle}
            </h3>
            <div className="space-y-2 text-sm">
              <p className="break-all">{settings?.contactEmail || 'contact@talayaban.example'}</p>
              <p>{settings?.contactPhonePlaceholder}</p>
              <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {address}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-500">
          <p>{t.footer.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
