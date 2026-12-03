'use client';

import React, { useState } from 'react';
import { useApp } from '@/components/providers/app-providers';
import { formatDate, formatNumber, formatToman } from '@/lib/format';
import type { FulfillmentStatus, Order, PublicUser } from '@/lib/types';

export type AdminUserItem = PublicUser & {
  ordersCount: number;
  totalSpentToman: number;
};

export function AdminOrdersPanel({
  orders,
  onReload,
}: {
  orders: Order[];
  onReload: (q?: string, payStatus?: string) => Promise<void>;
}) {
  const { lang, t, apiFetch, notify } = useApp();
  const isFa = lang === 'fa';
  const [search, setSearch] = useState('');
  const [payFilter, setPayFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [fulfillment, setFulfillment] = useState<FulfillmentStatus>('pending');
  const [notes, setNotes] = useState('');
  const [refundReason, setRefundReason] = useState('');
  const [reconcileRefund, setReconcileRefund] = useState(false);

  function selectOrder(o: Order) {
    setSelectedOrder(o);
    setFulfillment(o.fulfillmentStatus);
    setNotes(o.adminInternalNotes || '');
    setRefundReason('');
    setReconcileRefund(false);
  }

  async function handleUpdateOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedOrder) return;
    const res = await apiFetch('/api/admin/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: selectedOrder.id,
        fulfillmentStatus: fulfillment,
        adminInternalNotes: notes,
        reconcileRefund,
        refundReason: reconcileRefund ? refundReason : undefined,
      }),
    });
    if (!res.ok) {
      notify(t.common.errorGeneric, 'error');
      return;
    }
    setSelectedOrder(null);
    await onReload(search, payFilter);
    notify(t.common.savedSuccess, 'success');
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t.common.search}
          className="h-10 flex-1 min-w-[200px] rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
        />
        <select
          value={payFilter}
          onChange={(e) => setPayFilter(e.target.value)}
          className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
        >
          <option value="all">{t.common.all}</option>
          <option value="pending">{t.status.payment.pending}</option>
          <option value="paid">{t.status.payment.paid}</option>
          <option value="failed">{t.status.payment.failed}</option>
          <option value="cancelled">{t.status.payment.cancelled}</option>
          <option value="refunded">{t.status.payment.refunded}</option>
        </select>
        <button
          type="button"
          onClick={() => onReload(search, payFilter)}
          className="h-10 rounded-lg bg-indigo-600 px-4 text-xs font-semibold text-white dark:bg-violet-600"
        >
          {t.common.search}
        </button>
      </div>

      {selectedOrder && (
        <form
          onSubmit={handleUpdateOrder}
          className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-[#0e1428]"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-mono-num text-base font-bold">{selectedOrder.orderNumber}</h3>
            <button
              type="button"
              onClick={() => setSelectedOrder(null)}
              className="text-xs text-slate-500"
            >
              {t.common.close}
            </button>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {selectedOrder.customerName} · {selectedOrder.customerEmail} ·{' '}
            {selectedOrder.customerMobile}
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium">
                {isFa ? 'وضعیت انجام سفارش' : 'Fulfillment Status'}
              </label>
              <select
                value={fulfillment}
                onChange={(e) => setFulfillment(e.target.value as FulfillmentStatus)}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
              >
                <option value="pending">{t.status.fulfillment.pending}</option>
                <option value="in_progress">{t.status.fulfillment.in_progress}</option>
                <option value="delivered">{t.status.fulfillment.delivered}</option>
                <option value="cancelled">{t.status.fulfillment.cancelled}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium">
                {isFa ? 'یادداشت داخلی مدیر' : 'Internal Notes'}
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
              />
            </div>
          </div>

          {selectedOrder.paymentStatus === 'paid' && (
            <div className="rounded-xl border border-amber-300/60 p-3 text-xs space-y-2 dark:border-amber-700/40">
              <label className="inline-flex items-center gap-2 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={reconcileRefund}
                  onChange={(e) => setReconcileRefund(e.target.checked)}
                />
                <span>{isFa ? 'ثبت استرداد وجه حسابرسی‌شده (Refund)' : 'Reconcile Audited Refund'}</span>
              </label>
              {reconcileRefund && (
                <input
                  type="text"
                  required
                  minLength={5}
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  placeholder={isFa ? 'دلیل استرداد (الزامی)' : 'Required refund reason'}
                  className="h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-[#131b35]"
                />
              )}
            </div>
          )}

          <button
            type="submit"
            className="h-10 rounded-lg bg-indigo-600 px-5 text-sm font-semibold text-white dark:bg-violet-600"
          >
            {t.admin.saveChanges}
          </button>
        </form>
      )}

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-[#0e1428]">
          {t.dashboard.noOrders}
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((ord) => (
            <div
              key={ord.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 text-sm dark:border-slate-800 dark:bg-[#0e1428]"
            >
              <div>
                <p className="font-mono-num font-bold text-slate-950 dark:text-white">
                  {ord.orderNumber}
                </p>
                <p className="text-xs text-slate-500">
                  {ord.customerName} · {ord.customerEmail} · {formatDate(ord.createdAt, lang)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-end">
                  <p className="font-mono-num font-semibold">{formatToman(ord.totalToman, lang)}</p>
                  <p className="text-xs text-slate-500">
                    {t.status.payment[ord.paymentStatus]} ·{' '}
                    {t.status.fulfillment[ord.fulfillmentStatus]}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => selectOrder(ord)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium dark:border-slate-700"
                >
                  {t.admin.edit}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminUsersPanel({
  users,
  onReload,
}: {
  users: AdminUserItem[];
  onReload: (q?: string) => Promise<void>;
}) {
  const { lang, t, apiFetch, user: currentUser, notify } = useApp();
  const [search, setSearch] = useState('');

  async function toggleStatus(u: AdminUserItem) {
    const nextStatus = u.status === 'active' ? 'suspended' : 'active';
    const res = await apiFetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: u.id, status: nextStatus }),
    });
    if (!res.ok) {
      notify(t.common.errorGeneric, 'error');
      return;
    }
    await onReload(search);
    notify(t.common.savedSuccess, 'success');
  }

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t.common.search}
          className="h-10 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
        />
        <button
          type="button"
          onClick={() => onReload(search)}
          className="h-10 rounded-lg bg-indigo-600 px-4 text-xs font-semibold text-white dark:bg-violet-600"
        >
          {t.common.search}
        </button>
      </div>

      <div className="space-y-3">
        {users.map((u) => (
          <div
            key={u.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 text-sm dark:border-slate-800 dark:bg-[#0e1428]"
          >
            <div>
              <p className="font-semibold text-slate-950 dark:text-white">
                {u.fullName} ({u.role})
              </p>
              <p className="text-xs text-slate-500">
                {u.email} · {t.status.user[u.status]} · {formatNumber(u.ordersCount, lang)}{' '}
                {t.dashboard.nav.orders}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono-num text-xs font-semibold">
                {formatToman(u.totalSpentToman, lang)}
              </span>
              {u.id !== currentUser?.id && (
                <button
                  type="button"
                  onClick={() => toggleStatus(u)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium dark:border-slate-700"
                >
                  {u.status === 'active'
                    ? lang === 'fa'
                      ? 'مسدودسازی'
                      : 'Suspend'
                    : lang === 'fa'
                      ? 'فعال‌سازی'
                      : 'Activate'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
