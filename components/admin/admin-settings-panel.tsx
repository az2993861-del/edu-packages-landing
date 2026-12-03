'use client';

import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import type { FaqItem, SiteSettings, SupportRequest } from '@/lib/types';

export function AdminSettingsAndSupportPanel({
  settings,
  faqs,
  supportRequests,
  onReload,
}: {
  settings: SiteSettings;
  faqs: FaqItem[];
  supportRequests: SupportRequest[];
  onReload: () => Promise<void>;
}) {
  const { lang, t, apiFetch, notify } = useApp();
  const isFa = lang === 'fa';

  const [form, setForm] = useState<SiteSettings>(settings);

  // FAQ form
  const [questionFa, setQuestionFa] = useState('');
  const [questionEn, setQuestionEn] = useState('');
  const [answerFa, setAnswerFa] = useState('');
  const [answerEn, setAnswerEn] = useState('');

  // Support reply draft map
  const [replies, setReplies] = useState<Record<string, string>>({});

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiFetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (!res.ok) {
      notify(t.common.errorGeneric, 'error');
      return;
    }
    await onReload();
    notify(t.common.savedSuccess, 'success');
  }

  async function handleAddFaq(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiFetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        questionFa,
        questionEn,
        answerFa,
        answerEn,
        sortOrder: faqs.length + 1,
        isPublished: true,
      }),
    });
    if (res.ok) {
      setQuestionFa('');
      setQuestionEn('');
      setAnswerFa('');
      setAnswerEn('');
      await onReload();
      notify(t.common.savedSuccess, 'success');
    }
  }

  async function handleDeleteFaq(faqId: string) {
    await apiFetch(`/api/admin/settings?faqId=${encodeURIComponent(faqId)}`, {
      method: 'DELETE',
    });
    await onReload();
  }

  async function handleReplyTicket(ticketId: string) {
    const reply = replies[ticketId] || '';
    const res = await apiFetch(
      `/api/admin/settings?ticketId=${encodeURIComponent(ticketId)}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'answered',
          adminReply: reply,
        }),
      }
    );
    if (res.ok) {
      await onReload();
      notify(t.common.savedSuccess, 'success');
    }
  }

  return (
    <div className="space-y-8">
      {/* Website Settings */}
      <form
        onSubmit={handleSaveSettings}
        className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 dark:border-slate-800 dark:bg-[#0e1428]"
      >
        <h2 className="text-lg font-bold text-slate-950 dark:text-white">
          {t.admin.nav.settings}
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium">{isFa ? 'نام برند فارسی' : 'Brand Name (FA)'}</label>
            <input
              type="text"
              value={form.brandNameFa}
              onChange={(e) => setForm({ ...form, brandNameFa: e.target.value })}
              className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">{isFa ? 'نام برند انگلیسی' : 'Brand Name (EN)'}</label>
            <input
              type="text"
              dir="ltr"
              value={form.brandNameEn}
              onChange={(e) => setForm({ ...form, brandNameEn: e.target.value })}
              className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">{isFa ? 'تیتر اصلی صفحه نخست (فارسی)' : 'Hero Headline (FA)'}</label>
            <input
              type="text"
              value={form.heroHeadlineFa}
              onChange={(e) => setForm({ ...form, heroHeadlineFa: e.target.value })}
              className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">{isFa ? 'تیتر اصلی صفحه نخست (انگلیسی)' : 'Hero Headline (EN)'}</label>
            <input
              type="text"
              dir="ltr"
              value={form.heroHeadlineEn}
              onChange={(e) => setForm({ ...form, heroHeadlineEn: e.target.value })}
              className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">{isFa ? 'توضیح هیرو (فارسی)' : 'Hero Subtitle (FA)'}</label>
            <textarea
              rows={2}
              value={form.heroSubtitleFa}
              onChange={(e) => setForm({ ...form, heroSubtitleFa: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm dark:border-slate-700 dark:bg-[#131b35]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">{isFa ? 'توضیح هیرو (انگلیسی)' : 'Hero Subtitle (EN)'}</label>
            <textarea
              rows={2}
              dir="ltr"
              value={form.heroSubtitleEn}
              onChange={(e) => setForm({ ...form, heroSubtitleEn: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm dark:border-slate-700 dark:bg-[#131b35]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">{t.contactSection.emailLabel}</label>
            <input
              type="email"
              dir="ltr"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">{t.contactSection.phoneLabel}</label>
            <input
              type="text"
              value={form.contactPhonePlaceholder}
              onChange={(e) => setForm({ ...form, contactPhonePlaceholder: e.target.value })}
              className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-4 text-xs">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.showCoursesSection}
              onChange={(e) => setForm({ ...form, showCoursesSection: e.target.checked })}
            />
            <span>{isFa ? 'نمایش بخش دوره‌ها در صفحه اصلی' : 'Show Courses Section'}</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.showFaqSection}
              onChange={(e) => setForm({ ...form, showFaqSection: e.target.checked })}
            />
            <span>{isFa ? 'نمایش بخش پرسش‌های متداول' : 'Show FAQ Section'}</span>
          </label>
        </div>

        <button
          type="submit"
          className="h-10 rounded-lg bg-indigo-600 px-5 text-sm font-semibold text-white dark:bg-violet-600"
        >
          {t.admin.saveChanges}
        </button>
      </form>

      {/* FAQ Management */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 dark:border-slate-800 dark:bg-[#0e1428]">
        <h3 className="text-base font-bold text-slate-950 dark:text-white">
          {t.faqSection.sectionTitle}
        </h3>
        <form onSubmit={handleAddFaq} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            type="text"
            required
            value={questionFa}
            onChange={(e) => setQuestionFa(e.target.value)}
            placeholder={isFa ? 'سوال فارسی' : 'Question (FA)'}
            className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
          />
          <input
            type="text"
            required
            dir="ltr"
            value={questionEn}
            onChange={(e) => setQuestionEn(e.target.value)}
            placeholder="Question (EN)"
            className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
          />
          <textarea
            rows={2}
            required
            value={answerFa}
            onChange={(e) => setAnswerFa(e.target.value)}
            placeholder={isFa ? 'پاسخ فارسی' : 'Answer (FA)'}
            className="rounded-lg border border-slate-300 bg-white p-2.5 text-sm dark:border-slate-700 dark:bg-[#131b35]"
          />
          <textarea
            rows={2}
            required
            dir="ltr"
            value={answerEn}
            onChange={(e) => setAnswerEn(e.target.value)}
            placeholder="Answer (EN)"
            className="rounded-lg border border-slate-300 bg-white p-2.5 text-sm dark:border-slate-700 dark:bg-[#131b35]"
          />
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="h-9 rounded-lg bg-indigo-600 px-4 text-xs font-semibold text-white dark:bg-violet-600"
            >
              {t.admin.createNew}
            </button>
          </div>
        </form>

        <div className="space-y-2.5">
          {faqs.map((faq) => (
            <div
              key={faq.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-800"
            >
              <span className="font-medium">{isFa ? faq.questionFa : faq.questionEn}</span>
              <button
                type="button"
                onClick={() => handleDeleteFaq(faq.id)}
                className="text-red-600 dark:text-red-400 p-1"
                aria-label={t.admin.delete}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Support Requests Queue */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-[#0e1428]">
        <h3 className="text-base font-bold text-slate-950 dark:text-white">
          {t.dashboard.nav.support}
        </h3>
        {supportRequests.length === 0 ? (
          <p className="text-sm text-slate-500">{t.dashboard.noSupportRequests}</p>
        ) : (
          <div className="space-y-3">
            {supportRequests.map((sr) => (
              <div
                key={sr.id}
                className="rounded-xl border border-slate-200 p-4 text-xs space-y-2 dark:border-slate-800"
              >
                <div className="flex justify-between font-semibold">
                  <span>{sr.subject}</span>
                  <span>
                    {sr.userEmail} · {t.status.support[sr.status]}
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-300">{sr.message}</p>
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={replies[sr.id] ?? sr.adminReply ?? ''}
                    onChange={(e) => setReplies({ ...replies, [sr.id]: e.target.value })}
                    placeholder={isFa ? 'پاسخ مدیر...' : 'Admin reply...'}
                    className="h-9 flex-1 rounded-lg border border-slate-300 bg-white px-3 dark:border-slate-700 dark:bg-[#131b35]"
                  />
                  <button
                    type="button"
                    onClick={() => handleReplyTicket(sr.id)}
                    className="h-9 rounded-lg bg-indigo-600 px-3 font-semibold text-white dark:bg-violet-600"
                  >
                    {t.common.save}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
