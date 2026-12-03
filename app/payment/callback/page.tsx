'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AlertCircle, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { CartDrawer } from '@/components/cart/cart-drawer';
import { formatToman } from '@/lib/format';
import type { Order } from '@/lib/types';

function PaymentCallbackInner() {
  const { lang, t, apiFetch, authLoading, user } = useApp();
  const params = useSearchParams();

  const authority = params.get('Authority') || params.get('authority');
  const statusParam = params.get('Status') || params.get('status') || '';
  const orderId = params.get('orderId');
  const modeParam = params.get('mode');

  const [state, setState] = useState<
    'verifying' | 'paid' | 'failed' | 'cancelled' | 'pending' | 'unconfigured'
  >(authority ? 'verifying' : modeParam === 'unconfigured' ? 'unconfigured' : 'pending');
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (authLoading || !user) return;

    async function runVerification() {
      if (authority) {
        const res = await apiFetch('/api/payments/zarinpal/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId: orderId || undefined,
            authority,
            statusParam,
          }),
        });
        const data = await res.json();
        if (data.order) setOrder(data.order);
        if (data.status === 'paid') setState('paid');
        else if (data.status === 'cancelled') setState('cancelled');
        else setState('failed');
        return;
      }

      if (orderId) {
        const res = await apiFetch('/api/orders');
        if (res.ok) {
          const data = (await res.json()) as { orders: Order[] };
          const found = data.orders.find((o) => o.id === orderId);
          if (found) {
            setOrder(found);
            if (found.paymentStatus === 'paid') setState('paid');
            else if (modeParam === 'unconfigured') setState('unconfigured');
            else setState('pending');
          }
        }
      }
    }

    runVerification();
  }, [apiFetch, authLoading, authority, modeParam, orderId, statusParam, user]);

  async function handleRetryPayment() {
    if (!order) return;
    const res = await apiFetch('/api/payments/zarinpal/initiate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId: order.id }),
    });
    const data = await res.json();
    if (res.ok && data.configured && data.redirectUrl) {
      window.location.assign(data.redirectUrl);
    } else if (data.mode === 'unconfigured') {
      setState('unconfigured');
    }
  }

  const content = {
    verifying: {
      icon: <Clock className="h-8 w-8 text-indigo-600 dark:text-amber-400" />,
      title: t.paymentResult.verifyingTitle,
      desc: '',
    },
    paid: {
      icon: <CheckCircle2 className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />,
      title: t.paymentResult.paidTitle,
      desc: t.paymentResult.paidDesc,
    },
    failed: {
      icon: <XCircle className="h-8 w-8 text-red-600 dark:text-red-400" />,
      title: t.paymentResult.failedTitle,
      desc: t.paymentResult.failedDesc,
    },
    cancelled: {
      icon: <AlertCircle className="h-8 w-8 text-amber-600 dark:text-amber-400" />,
      title: t.paymentResult.cancelledTitle,
      desc: t.paymentResult.cancelledDesc,
    },
    pending: {
      icon: <Clock className="h-8 w-8 text-indigo-600 dark:text-amber-400" />,
      title: t.paymentResult.pendingTitle,
      desc: t.paymentResult.pendingDesc,
    },
    unconfigured: {
      icon: <AlertCircle className="h-8 w-8 text-amber-600 dark:text-amber-400" />,
      title: t.paymentResult.unconfiguredTitle,
      desc: t.paymentResult.unconfiguredDesc,
    },
  }[state];

  return (
    <div className="mx-auto w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 text-center dark:border-slate-800 dark:bg-[#0e1428]">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-[#131b35]">
        {content.icon}
      </div>
      <h1 className="mt-4 text-xl font-bold text-slate-950 dark:text-white">
        {content.title}
      </h1>
      {content.desc && (
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {content.desc}
        </p>
      )}

      {order && (
        <dl className="mt-6 space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm text-start dark:border-slate-800 dark:bg-[#131b35]">
          <div className="flex items-center justify-between">
            <dt className="text-slate-500 dark:text-slate-400">{t.paymentResult.orderNumber}</dt>
            <dd className="font-mono-num font-semibold">{order.orderNumber}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-slate-500 dark:text-slate-400">{t.paymentResult.amount}</dt>
            <dd className="font-mono-num font-semibold">{formatToman(order.totalToman, lang)}</dd>
          </div>
          {order.latestPayment?.refId && (
            <div className="flex items-center justify-between">
              <dt className="text-slate-500 dark:text-slate-400">{t.paymentResult.refId}</dt>
              <dd className="font-mono-num font-semibold">{order.latestPayment.refId}</dd>
            </div>
          )}
        </dl>
      )}

      <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
        <Link
          href="/dashboard?tab=orders"
          className="inline-flex h-11 items-center justify-center rounded-lg bg-indigo-600 px-5 text-sm font-semibold text-white dark:bg-violet-600"
        >
          {t.paymentResult.goDashboard}
        </Link>
        {(state === 'failed' || state === 'cancelled') && order && (
          <button
            type="button"
            onClick={handleRetryPayment}
            className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-300 px-5 text-sm font-semibold dark:border-slate-700"
          >
            {t.checkout.retryPayment}
          </button>
        )}
      </div>
    </div>
  );
}

export default function PaymentCallbackPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <SiteHeader />
      <CartDrawer />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <Suspense fallback={<div className="h-64 w-full max-w-lg rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0e1428]" />}>
          <PaymentCallbackInner />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
