'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { formatNumber, formatToman } from '@/lib/format';

export function CartDrawer() {
  const {
    lang,
    t,
    cart,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
  } = useApp();

  if (!cartOpen) return null;

  const hasUnconfiguredPrice = cart.some(
    (item) => item.product.priceToman === null || item.product.priceToman <= 0
  );
  const subtotal = cart.reduce(
    (sum, item) => sum + (item.product.priceToman || 0) * item.quantity,
    0
  );

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={t.cart.title}>
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
        onClick={() => setCartOpen(false)}
      />
      <aside className="fixed inset-y-0 end-0 z-10 flex w-full max-w-md flex-col border-s border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0e1428]">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2 text-base font-semibold text-slate-950 dark:text-white">
            <ShoppingBag className="h-5 w-5 text-indigo-600 dark:text-amber-400" />
            <span>{t.cart.title}</span>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-[#151c36]"
            aria-label={t.common.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-[#151c36] dark:text-slate-400">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                {t.cart.emptyTitle}
              </h3>
              <p className="mt-2 max-w-xs text-sm text-slate-500 dark:text-slate-400">
                {t.cart.emptyDescription}
              </p>
              <Link
                href="/#pricing"
                onClick={() => setCartOpen(false)}
                className="mt-6 inline-flex h-11 items-center rounded-lg bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700 dark:bg-violet-600 dark:hover:bg-violet-500"
              >
                {t.cart.browsePackage}
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {cart.map((item) => {
                const title = lang === 'fa' ? item.product.titleFa : item.product.titleEn;
                const priceUnconfigured =
                  item.product.priceToman === null || item.product.priceToman <= 0;

                return (
                  <li
                    key={item.productId}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#131b35]"
                  >
                    <div className="flex gap-3">
                      <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-slate-200 dark:bg-slate-900">
                        <Image
                          src={item.product.imageUrl || '/images/package_showcase.jpg'}
                          alt={title}
                          fill
                          referrerPolicy="no-referrer"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="text-sm font-semibold text-slate-950 dark:text-white leading-snug">
                          {title}
                        </h4>
                        <p className="mt-1 font-mono-num text-sm font-medium text-indigo-700 dark:text-amber-300">
                          {formatToman(item.product.priceToman, lang)}
                        </p>
                        {priceUnconfigured && (
                          <p className="mt-1 text-xs text-amber-700 dark:text-amber-300">
                            {t.cart.unconfiguredItemWarning}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-slate-200/80 pt-3 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQty(item.productId, Math.max(1, item.quantity - 1))
                          }
                          disabled={item.quantity <= 1}
                          aria-label="Decrease quantity"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:bg-[#0e1428] dark:text-slate-200"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="font-mono-num min-w-[1.5rem] text-center text-sm font-medium">
                          {formatNumber(item.quantity, lang)}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.productId, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-[#0e1428] dark:text-slate-200"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700 dark:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{t.cart.remove}</span>
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-slate-200 p-5 dark:border-slate-800">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600 dark:text-slate-300">{t.cart.subtotal}</span>
              <span className="font-mono-num text-base font-bold text-slate-950 dark:text-white">
                {hasUnconfiguredPrice
                  ? formatToman(null, lang)
                  : formatToman(subtotal, lang)}
              </span>
            </div>

            <Link
              href={hasUnconfiguredPrice ? '/#pricing' : '/checkout'}
              onClick={() => setCartOpen(false)}
              aria-disabled={hasUnconfiguredPrice}
              className={`mt-4 inline-flex h-11 w-full items-center justify-center rounded-lg px-4 text-sm font-semibold transition-colors ${
                hasUnconfiguredPrice
                  ? 'cursor-not-allowed bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-violet-600 dark:hover:bg-violet-500'
              }`}
            >
              {t.cart.proceedCheckout}
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
