'use client';

import React, { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, KeyRound, MailCheck, UserPlus } from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { CartDrawer } from '@/components/cart/cart-drawer';

type AuthMode = 'login' | 'register' | 'reset';

function AuthFormInner() {
  const { lang, t, apiFetch, setBearerToken, refreshSession, notify, user } = useApp();
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') || '/dashboard';

  const [mode, setMode] = useState<AuthMode>(
    searchParams.get('mode') === 'register' ? 'register' : 'login'
  );
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetStep, setResetStep] = useState<'request' | 'confirm'>('request');
  const [previewVerifyToken, setPreviewVerifyToken] = useState<string | null>(null);
  const [previewResetToken, setPreviewResetToken] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const translateError = (code?: string) => {
    if (!code) return t.common.errorGeneric;
    return t.auth.errors[code] || t.common.errorGeneric;
  };

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await apiFetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(translateError(data.error));
        return;
      }
      if (data.token) setBearerToken(data.token);
      await refreshSession();
      router.push(nextPath.startsWith('/') ? nextPath : '/dashboard');
    } catch {
      setErrorMsg(t.common.errorGeneric);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await apiFetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          mobile: mobile.trim(),
          password,
          preferredLanguage: lang,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(translateError(data.error));
        return;
      }
      if (data.token) setBearerToken(data.token);
      await refreshSession();
      if (data.verificationPreviewToken) {
        setPreviewVerifyToken(data.verificationPreviewToken);
        notify(t.auth.verifyBannerTitle, 'success');
      } else {
        router.push(nextPath.startsWith('/') ? nextPath : '/dashboard');
      }
    } catch {
      setErrorMsg(t.common.errorGeneric);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerifyPreviewToken() {
    if (!previewVerifyToken) return;
    setSubmitting(true);
    try {
      const res = await apiFetch('/api/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: previewVerifyToken }),
      });
      if (res.ok) {
        await refreshSession();
        notify(t.auth.verifySuccess, 'success');
        router.push(nextPath.startsWith('/') ? nextPath : '/dashboard');
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResetRequest(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await apiFetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(translateError(data.error));
        return;
      }
      if (data.resetPreviewToken) {
        setPreviewResetToken(data.resetPreviewToken);
        setResetToken(data.resetPreviewToken);
      }
      setResetStep('confirm');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResetConfirm(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await apiFetch('/api/auth/reset-password', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: resetToken, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(translateError(data.error));
        return;
      }
      notify(t.auth.resetSuccess, 'success');
      setMode('login');
      setResetStep('request');
      setPreviewResetToken(null);
    } finally {
      setSubmitting(false);
    }
  }

  if (previewVerifyToken) {
    return (
      <div className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#0e1428]">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-300">
          <MailCheck className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-slate-950 dark:text-white">
          {t.auth.verifyBannerTitle}
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {lang === 'fa'
            ? 'چون سرور ایمیل SMTP تنظیم نشده است، توکن تایید ایمیل برای آزمایش مستقیم در اینجا آماده است:'
            : 'SMTP is not configured on this server; use the verification action below to confirm your email:'}
        </p>
        <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono-num text-xs break-all dark:border-slate-800 dark:bg-[#131b35]">
          {previewVerifyToken}
        </div>
        <div className="mt-5 flex flex-col gap-2">
          <button
            type="button"
            disabled={submitting}
            onClick={handleVerifyPreviewToken}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700 dark:bg-violet-600"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{t.auth.verifyBannerAction}</span>
          </button>
          <Link
            href={nextPath.startsWith('/') ? nextPath : '/dashboard'}
            className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-200 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
          >
            {t.nav.dashboard}
          </Link>
        </div>
      </div>
    );
  }

  if (user && !previewVerifyToken) {
    return (
      <div className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 text-center dark:border-slate-800 dark:bg-[#0e1428]">
        <h1 className="text-xl font-bold text-slate-950 dark:text-white">
          {t.dashboard.welcome}، {user.fullName}
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
        <div className="mt-6 flex flex-col gap-2">
          <Link
            href="/dashboard"
            className="inline-flex h-11 items-center justify-center rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white dark:bg-violet-600"
          >
            {t.nav.dashboard}
          </Link>
          {user.role === 'admin' && (
            <Link
              href="/admin"
              className="inline-flex h-11 items-center justify-center rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 text-sm font-semibold text-amber-700 dark:text-amber-300"
            >
              {t.nav.admin}
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm dark:border-slate-800 dark:bg-[#0e1428]">
      <div className="flex items-center gap-2 rounded-lg bg-slate-100 p-1 dark:bg-[#131b35]">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setErrorMsg(null);
          }}
          className={`flex-1 rounded-md py-2 text-xs font-semibold transition-colors ${
            mode === 'login'
              ? 'bg-white text-slate-950 shadow-sm dark:bg-[#0e1428] dark:text-white'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          {t.nav.login}
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register');
            setErrorMsg(null);
          }}
          className={`flex-1 rounded-md py-2 text-xs font-semibold transition-colors ${
            mode === 'register'
              ? 'bg-white text-slate-950 shadow-sm dark:bg-[#0e1428] dark:text-white'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          {t.auth.submitRegister}
        </button>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800 dark:border-red-800/70 dark:bg-red-950/60 dark:text-red-200"
        >
          {errorMsg}
        </div>
      )}

      {mode === 'login' && (
        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <h1 className="text-xl font-bold text-slate-950 dark:text-white">
              {t.auth.loginTitle}
            </h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {t.auth.loginSubtitle}
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.auth.email}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              dir="ltr"
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-950 dark:border-slate-700 dark:bg-[#131b35] dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.auth.password}
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              dir="ltr"
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-950 dark:border-slate-700 dark:bg-[#131b35] dark:text-white"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-60 dark:bg-violet-600 dark:hover:bg-violet-500"
          >
            <KeyRound className="h-4 w-4" />
            <span>{submitting ? t.common.loading : t.auth.submitLogin}</span>
          </button>

          <div className="flex items-center justify-between pt-1 text-xs">
            <button
              type="button"
              onClick={() => {
                setMode('reset');
                setResetStep('request');
                setErrorMsg(null);
              }}
              className="text-indigo-600 hover:underline dark:text-amber-300"
            >
              {t.auth.forgotPassword}
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className="text-slate-600 hover:underline dark:text-slate-400"
            >
              {t.auth.noAccount}
            </button>
          </div>
        </form>
      )}

      {mode === 'register' && (
        <form onSubmit={handleRegister} className="mt-6 space-y-4">
          <div>
            <h1 className="text-xl font-bold text-slate-950 dark:text-white">
              {t.auth.registerTitle}
            </h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {t.auth.registerSubtitle}
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.auth.fullName}
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-950 dark:border-slate-700 dark:bg-[#131b35] dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.auth.email}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              dir="ltr"
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-950 dark:border-slate-700 dark:bg-[#131b35] dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.auth.mobile}
            </label>
            <input
              type="tel"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder={t.auth.mobilePlaceholder}
              dir="ltr"
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono-num text-sm text-slate-950 dark:border-slate-700 dark:bg-[#131b35] dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.auth.password}
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              dir="ltr"
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-950 dark:border-slate-700 dark:bg-[#131b35] dark:text-white"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-60 dark:bg-violet-600 dark:hover:bg-violet-500"
          >
            <UserPlus className="h-4 w-4" />
            <span>{submitting ? t.common.loading : t.auth.submitRegister}</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('login')}
            className="block w-full text-center text-xs text-slate-600 hover:underline dark:text-slate-400"
          >
            {t.auth.hasAccount}
          </button>
        </form>
      )}

      {mode === 'reset' && (
        <div className="mt-6 space-y-4">
          <div>
            <h1 className="text-xl font-bold text-slate-950 dark:text-white">
              {t.auth.resetTitle}
            </h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {t.auth.resetSubtitle}
            </p>
          </div>

          {resetStep === 'request' ? (
            <form onSubmit={handleResetRequest} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {t.auth.email}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  dir="ltr"
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-950 dark:border-slate-700 dark:bg-[#131b35] dark:text-white"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white dark:bg-violet-600"
              >
                {t.auth.submitResetRequest}
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetConfirm} className="space-y-4">
              {previewResetToken && (
                <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs dark:border-amber-700/60 dark:bg-amber-950/40">
                  <p className="font-semibold text-amber-900 dark:text-amber-200">
                    {lang === 'fa' ? 'توکن بازیابی (محیط تست بدون SMTP):' : 'Reset token (SMTP unconfigured):'}
                  </p>
                  <p className="mt-1 font-mono-num break-all text-amber-800 dark:text-amber-300">
                    {previewResetToken}
                  </p>
                </div>
              )}
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Token
                </label>
                <input
                  type="text"
                  required
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  dir="ltr"
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono-num text-xs text-slate-950 dark:border-slate-700 dark:bg-[#131b35] dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {t.dashboard.newPassword}
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  dir="ltr"
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-950 dark:border-slate-700 dark:bg-[#131b35] dark:text-white"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white dark:bg-violet-600"
              >
                {t.auth.submitResetConfirm}
              </button>
            </form>
          )}

          <button
            type="button"
            onClick={() => setMode('login')}
            className="block w-full text-center text-xs text-slate-600 hover:underline dark:text-slate-400"
          >
            {t.auth.hasAccount}
          </button>
        </div>
      )}
    </div>
  );
}

export default function AuthPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <SiteHeader />
      <CartDrawer />
      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <Suspense fallback={<div className="h-96 w-full max-w-md rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0e1428]" />}>
          <AuthFormInner />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
