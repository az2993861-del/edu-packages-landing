'use client';

import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '@/components/providers/app-providers';
import { formatDate, formatNumber, formatToman } from '@/lib/format';
import type { AdminActivityLog } from '@/lib/types';

export interface AdminOverviewData {
  metrics: {
    totalUsers: number;
    totalOrders: number;
    totalRevenueToman: number;
    paidOrders: number;
    pendingOrders: number;
  };
  salesByDate: { date: string; ordersCount: number; revenueToman: number; paidCount: number }[];
  paymentStats: { status: string; count: number; totalToman: number }[];
  popularProducts: { titleFa: string; titleEn: string; totalQty: number; totalToman: number }[];
  newUsersByDate: { date: string; count: number }[];
  recentLogs: AdminActivityLog[];
}

export function AdminOverviewAndReports({
  mode,
  data,
  onFilterDates,
}: {
  mode: 'overview' | 'reports' | 'logs';
  data: AdminOverviewData;
  onFilterDates: (from: string, to: string) => void;
}) {
  const { lang, t } = useApp();
  const isFa = lang === 'fa';
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  if (mode === 'logs') {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0e1428]">
        <h2 className="text-lg font-bold text-slate-950 dark:text-white">
          {t.admin.nav.logs}
        </h2>
        {data.recentLogs.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">{isFa ? 'رویدادی ثبت نشده است.' : 'No activity logged yet.'}</p>
        ) : (
          <div className="mt-4 space-y-2.5">
            {data.recentLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-800"
              >
                <div>
                  <span className="font-mono-num font-semibold text-indigo-700 dark:text-amber-300">
                    {log.action}
                  </span>{' '}
                  · <span>{log.targetType}</span> ·{' '}
                  <span className="text-slate-500">{log.adminEmail}</span>
                </div>
                <span className="font-mono-num text-slate-500">
                  {formatDate(log.createdAt, lang, true)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPI Metrics Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: t.admin.stats.totalUsers, val: formatNumber(data.metrics.totalUsers, lang) },
          { label: t.admin.stats.totalOrders, val: formatNumber(data.metrics.totalOrders, lang) },
          { label: t.admin.stats.paidOrders, val: formatNumber(data.metrics.paidOrders, lang) },
          { label: t.admin.stats.pendingOrders, val: formatNumber(data.metrics.pendingOrders, lang) },
          {
            label: t.admin.stats.totalRevenue,
            val: formatToman(data.metrics.totalRevenueToman, lang),
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0e1428]"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400">{kpi.label}</p>
            <p className="mt-2 font-mono-num text-lg font-bold text-slate-950 dark:text-white">
              {kpi.val}
            </p>
          </div>
        ))}
      </div>

      {mode === 'reports' && (
        <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0e1428]">
          <div>
            <label className="block text-xs text-slate-500">{isFa ? 'از تاریخ' : 'From'}</label>
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="mt-1 h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-[#131b35]"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500">{isFa ? 'تا تاریخ' : 'To'}</label>
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="mt-1 h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-[#131b35]"
            />
          </div>
          <button
            type="button"
            onClick={() => onFilterDates(from, to)}
            className="h-9 rounded-lg bg-indigo-600 px-4 text-xs font-semibold text-white dark:bg-violet-600"
          >
            {isFa ? 'اعمال فیلتر' : 'Apply Filter'}
          </button>
        </div>
      )}

      {/* Sales Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0e1428]">
        <h2 className="text-base font-bold text-slate-950 dark:text-white">
          {isFa ? 'روند فروش و سفارش‌ها بر اساس تاریخ' : 'Sales & Orders by Date'}
        </h2>
        {data.salesByDate.length === 0 ? (
          <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">
            {isFa
              ? 'هنوز سفارشی در پایگاه‌داده ثبت نشده است. آمار پس از ثبت سفارش واقعی اینجا نمایش داده می‌شود.'
              : 'No orders recorded in the database yet. Real order statistics will appear here automatically.'}
          </p>
        ) : (
          <div className="mt-5 h-72 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.salesByDate}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="revenueToman" fill="#7c3aed" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {mode === 'reports' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0e1428]">
            <h3 className="text-sm font-bold text-slate-950 dark:text-white">
              {isFa ? 'آمار وضعیت پرداخت' : 'Payment Status Breakdown'}
            </h3>
            {data.paymentStats.length === 0 ? (
              <p className="mt-4 text-xs text-slate-500">—</p>
            ) : (
              <div className="mt-4 space-y-2.5 text-sm">
                {data.paymentStats.map((ps) => (
                  <div key={ps.status} className="flex justify-between">
                    <span>{t.status.payment[ps.status] || ps.status}</span>
                    <span className="font-mono-num">
                      {formatNumber(ps.count, lang)} · {formatToman(ps.totalToman, lang)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0e1428]">
            <h3 className="text-sm font-bold text-slate-950 dark:text-white">
              {isFa ? 'محصولات پرفروش' : 'Popular Products'}
            </h3>
            {data.popularProducts.length === 0 ? (
              <p className="mt-4 text-xs text-slate-500">—</p>
            ) : (
              <div className="mt-4 space-y-2.5 text-sm">
                {data.popularProducts.map((pp) => (
                  <div key={pp.titleEn} className="flex justify-between">
                    <span>{isFa ? pp.titleFa : pp.titleEn}</span>
                    <span className="font-mono-num">
                      {formatNumber(pp.totalQty, lang)} · {formatToman(pp.totalToman, lang)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
