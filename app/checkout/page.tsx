'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertTriangle, CheckCircle2, CreditCard, Lock, Tag } from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { CartDrawer } from '@/components/cart/cart-drawer';
import { formatNumber, formatToman } from '@/lib/format';

export default function CheckoutPage() {
  const {
    lang,
    t,
    user,
    authLoading,
    gateway,
    cart,
    apiFetch,
    clearCart,
    notify,
  } = useApp();
  const router = useRouter();
  const isRtl = lang === 'fa';

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerMobile, setCustomerMobile] = useState('');
  const [billingCompany, setBillingCompany] = useState('');
  const [billingAddress, setBillingAddress] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [discountInput, setDiscountInput] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<{
    code: string;
    discountAmountToman: number;
  } | null>(null);
  const [discountError, setDiscountError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [idempotencyKey] = useState(
    () => `chk_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`
  );

  useEffect(() => {
    if (!user) return;
    queueMicrotask(() => {
      setCustomerName((prev) => prev || user.fullName);
      setCustomerEmail((prev) => prev || user.email);
      setCustomerMobile((prev) => prev || user.mobile || '');
    });
  }, [user]);

  const subtotalToman = useMemo(
    () =>
      cart.reduce(
        (sum, item) => sum + (item.product.priceToman || 0) * item.quantity,
        0
      ),
    [cart]
  );

  const hasUnconfiguredPrice = cart.some(
    (item) => item.product.priceToman === null || item.product.priceToman <= 0
  );

  const finalTotal = Math.max(
    0,
    subtotalToman - (appliedDiscount?.discountAmountToman || 0)
  );

  async function handleApplyDiscount() {
    setDiscountError(null);
    if (!discountInput.trim()) return;
    const res = await apiFetch('/api/discounts/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: discountInput.trim(),
        subtotalToman,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.valid) {
      setAppliedDiscount(null);
      setDiscountError(
        isRtl ? 'کد تخفیف معتبر نیست یا شرایط آن احراز نشده است.' : 'Invalid or ineligible discount code.'
      );
      return;
    }
    setAppliedDiscount({
      code: data.code,
      discountAmountToman: data.discountAmountToman,
    });
    notify(t.checkout.discountApplied, 'success');
  }

  async function handleSubmitOrder(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setSubmitError(null);

    if (!termsAccepted) {
      setSubmitError(
        isRtl
          ? 'لطفاً شرایط و ضوابط استفاده را تایید کنید.'
          : 'Please accept the terms and conditions.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const orderRes = await apiFetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerMobile,
          billingCompany,
          billingAddress,
          orderNotes,
          discountCode: appliedDiscount?.code || '',
          termsAccepted: true,
          idempotencyKey,
          items: cart.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        setSubmitError(
          orderData.error === 'INVALID_MOBILE'
            ? t.auth.errors.INVALID_MOBILE
            : t.common.errorGeneric
        );
        return;
      }

      const orderId = orderData.order.id as string;

      // Initiate Zarinpal payment on server
      const payRes = await apiFetch('/api/payments/zarinpal/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId }),
      });
      const payData = await payRes.json();

      await clearCart();

      if (payRes.ok && payData.configured && payData.redirectUrl) {
        window.location.assign(payData.redirectUrl);
        return;
      }

      router.push(
        `/payment/callback?orderId=${encodeURIComponent(orderId)}&mode=${encodeURIComponent(
          payData.mode || 'unconfigured'
        )}`
      );
    } catch {
      setSubmitError(t.common.errorGeneric);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <SiteHeader />
      <CartDrawer />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-950 sm:text-3xl dark:text-white">
            {t.checkout.title}
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {t.checkout.subtitle}
          </p>
        </div>

        {authLoading ? (
          <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0e1428]" />
        ) : !user ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#0e1428]">
            <Lock className="mx-auto h-8 w-8 text-indigo-600 dark:text-amber-400" />
            <p className="mt-4 text-base font-semibold text-slate-950 dark:text-white">
              {t.checkout.loginRequired}
            </p>
            <Link
              href="/auth?next=/checkout"
              className="mt-5 inline-flex h-11 items-center rounded-lg bg-indigo-600 px-6 text-sm font-semibold text-white dark:bg-violet-600"
            >
              {t.nav.login}
            </Link>
          </div>
        ) : cart.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#0e1428]">
            <h2 className="text-lg font-semibold text-slate-950 dark:text-white">
              {t.cart.emptyTitle}
            </h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              {t.cart.emptyDescription}
            </p>
            <Link
              href="/#pricing"
              className="mt-5 inline-flex h-11 items-center rounded-lg bg-indigo-600 px-6 text-sm font-semibold text-white dark:bg-violet-600"
            >
              {t.cart.browsePackage}
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Customer & Billing Form */}
            <div className="space-y-6 lg:col-span-7">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0e1428]">
                <h2 className="text-lg font-bold text-slate-950 dark:text-white">
                  {t.checkout.customerInfoTitle}
                </h2>

                {submitError && (
                  <div className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-800 dark:border-red-800/60 dark:bg-red-950/60 dark:text-red-200">
                    {submitError}
                  </div>
                )}

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      {t.checkout.fullName}
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      {t.checkout.email}
                    </label>
                    <input
                      type="email"
                      required
                      dir="ltr"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      {t.checkout.mobile}
                    </label>
                    <input
                      type="tel"
                      required
                      dir="ltr"
                      placeholder="09123456789"
                      value={customerMobile}
                      onChange={(e) => setCustomerMobile(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono-num text-sm dark:border-slate-700 dark:bg-[#131b35]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      {t.checkout.billingCompany}
                    </label>
                    <input
                      type="text"
                      value={billingCompany}
                      onChange={(e) => setBillingCompany(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      {t.checkout.billingAddress}
                    </label>
                    <input
                      type="text"
                      value={billingAddress}
                      onChange={(e) => setBillingAddress(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      {t.checkout.orderNotes}
                    </label>
                    <textarea
                      rows={3}
                      value={orderNotes}
                      onChange={(e) => setOrderNotes(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Gateway Info */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0e1428]">
                <h2 className="text-lg font-bold text-slate-950 dark:text-white">
                  {t.checkout.paymentMethodTitle}
                </h2>
                <div className="mt-4 flex items-start gap-3 rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 dark:border-violet-800/50 dark:bg-[#131b35]">
                  <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600 dark:text-amber-400" />
                  <div>
                    <p className="text-sm font-semibold text-slate-950 dark:text-white">
                      {t.checkout.zarinpalTitle}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {t.checkout.zarinpalDesc}
                    </p>
                  </div>
                </div>

                {!gateway.configured ? (
                  <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900 dark:border-amber-600/40 dark:bg-amber-950/30 dark:text-amber-200">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{t.checkout.gatewayUnconfiguredNotice}</span>
                  </div>
                ) : gateway.mode === 'sandbox' ? (
                  <div className="mt-4 flex items-center gap-2 text-xs text-amber-700 dark:text-amber-300">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{t.checkout.gatewaySandboxNotice}</span>
                  </div>
                ) : null}
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-5">
              <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0e1428]">
                <h2 className="text-lg font-bold text-slate-950 dark:text-white">
                  {t.checkout.orderSummaryTitle}
                </h2>

                <ul className="mt-4 divide-y divide-slate-200/80 dark:divide-slate-800">
                  {cart.map((item) => (
                    <li key={item.productId} className="flex items-center justify-between gap-3 py-3 text-sm">
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">
                          {isRtl ? item.product.titleFa : item.product.titleEn}
                        </p>
                        <p className="font-mono-num text-xs text-slate-500">
                          × {formatNumber(item.quantity, lang)}
                        </p>
                      </div>
                      <span className="font-mono-num font-semibold text-slate-950 dark:text-slate-100">
                        {formatToman(
                          item.product.priceToman ? item.product.priceToman * item.quantity : null,
                          lang
                        )}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* Discount Code */}
                <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-800">
                  <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                    <Tag className="h-3.5 w-3.5" />
                    <span>{t.checkout.discountLabel}</span>
                  </label>
                  <div className="mt-2 flex gap-2">
                    <input
                      type="text"
                      dir="ltr"
                      value={discountInput}
                      onChange={(e) => setDiscountInput(e.target.value)}
                      placeholder={t.checkout.discountPlaceholder}
                      className="h-10 flex-1 rounded-lg border border-slate-300 bg-white px-3 font-mono-num text-xs uppercase dark:border-slate-700 dark:bg-[#131b35]"
                    />
                    <button
                      type="button"
                      onClick={handleApplyDiscount}
                      className="h-10 rounded-lg border border-slate-300 px-4 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-[#151c36] whitespace-nowrap"
                    >
                      {t.checkout.applyDiscount}
                    </button>
                  </div>
                  {discountError && (
                    <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{discountError}</p>
                  )}
                  {appliedDiscount && (
                    <p className="mt-1.5 text-xs text-emerald-700 dark:text-emerald-400">
                      {t.checkout.discountApplied}: {appliedDiscount.code}
                    </p>
                  )}
                </div>

                <dl className="mt-5 space-y-2.5 border-t border-slate-200 pt-4 text-sm dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <dt className="text-slate-600 dark:text-slate-400">{t.checkout.subtotal}</dt>
                    <dd className="font-mono-num font-medium">{formatToman(subtotalToman, lang)}</dd>
                  </div>
                  {appliedDiscount && (
                    <div className="flex items-center justify-between text-emerald-700 dark:text-emerald-400">
                      <dt>{t.checkout.discount}</dt>
                      <dd className="font-mono-num font-medium">
                        - {formatToman(appliedDiscount.discountAmountToman, lang)}
                      </dd>
                    </div>
                  )}
                  <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-base font-bold dark:border-slate-800">
                    <dt>{t.checkout.finalTotal}</dt>
                    <dd className="font-mono-num text-indigo-700 dark:text-amber-300">
                      {hasUnconfiguredPrice ? formatToman(null, lang) : formatToman(finalTotal, lang)}
                    </dd>
                  </div>
                </dl>

                <label className="mt-5 flex items-start gap-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600"
                  />
                  <span>
                    {t.checkout.termsLabel}{' '}
                    <Link href="/legal/terms" className="underline">
                      ({t.footer.terms})
                    </Link>
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={submitting || hasUnconfiguredPrice}
                  className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-violet-600 dark:hover:bg-violet-500"
                >
                  {submitting ? t.checkout.processingOrder : t.checkout.submitOrder}
                </button>
              </div>
            </div>
          </form>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
