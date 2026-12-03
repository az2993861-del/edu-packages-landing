'use client';

import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { formatNumber, formatToman } from '@/lib/format';
import type { Course, CourseCategory, DiscountCode } from '@/lib/types';

export function AdminCoursesPanel({
  courses,
  categories,
  onReload,
}: {
  courses: Course[];
  categories: CourseCategory[];
  onReload: () => Promise<void>;
}) {
  const { lang, t, apiFetch, notify } = useApp();
  const isFa = lang === 'fa';

  const [showCourseForm, setShowCourseForm] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [titleFa, setTitleFa] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [slug, setSlug] = useState('');
  const [shortDescFa, setShortDescFa] = useState('');
  const [shortDescEn, setShortDescEn] = useState('');
  const [descriptionFa, setDescriptionFa] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [priceStr, setPriceStr] = useState('');
  const [isPublished, setIsPublished] = useState(false);
  const [comingSoon, setComingSoon] = useState(true);
  const [level, setLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');

  // Lesson creation state
  const [lessonCourseId, setLessonCourseId] = useState<string | null>(null);
  const [lesTitleFa, setLesTitleFa] = useState('');
  const [lesTitleEn, setLesTitleEn] = useState('');
  const [lesVideoUrl, setLesVideoUrl] = useState('');
  const [lesDuration, setLesDuration] = useState('15');

  function startEditCourse(c: Course) {
    setEditingCourseId(c.id);
    setShowCourseForm(true);
    setTitleFa(c.titleFa);
    setTitleEn(c.titleEn);
    setSlug(c.slug);
    setShortDescFa(c.shortDescFa);
    setShortDescEn(c.shortDescEn);
    setDescriptionFa(c.descriptionFa);
    setDescriptionEn(c.descriptionEn);
    setPriceStr(c.priceToman !== null ? String(c.priceToman) : '');
    setIsPublished(c.isPublished);
    setComingSoon(c.comingSoon);
    setLevel(c.level);
    setCategoryId(c.categoryId || '');
  }

  async function saveCourse(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiFetch('/api/admin/courses', {
      method: editingCourseId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...(editingCourseId ? { id: editingCourseId } : {}),
        categoryId: categoryId || null,
        slug: slug.trim(),
        titleFa,
        titleEn,
        shortDescFa,
        shortDescEn,
        descriptionFa,
        descriptionEn,
        priceToman: priceStr.trim() ? Number(priceStr.trim()) : null,
        isPublished,
        comingSoon,
        coverImageUrl: '/images/course_foundation.jpg',
        level,
      }),
    });
    if (!res.ok) {
      notify(t.common.errorGeneric, 'error');
      return;
    }
    setShowCourseForm(false);
    setEditingCourseId(null);
    await onReload();
    notify(t.common.savedSuccess, 'success');
  }

  async function addLesson(e: React.FormEvent) {
    e.preventDefault();
    if (!lessonCourseId) return;
    const res = await apiFetch('/api/admin/courses?kind=lesson', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        courseId: lessonCourseId,
        titleFa: lesTitleFa,
        titleEn: lesTitleEn,
        descriptionFa: '',
        descriptionEn: '',
        videoUrl: lesVideoUrl,
        attachmentUrl: null,
        attachmentLabel: null,
        durationMinutes: Number(lesDuration) || 10,
        sortOrder: 1,
        isFreePreview: false,
      }),
    });
    if (!res.ok) {
      notify(t.common.errorGeneric, 'error');
      return;
    }
    setLessonCourseId(null);
    setLesTitleFa('');
    setLesTitleEn('');
    setLesVideoUrl('');
    await onReload();
    notify(t.common.savedSuccess, 'success');
  }

  async function deleteCourse(id: string) {
    const res = await apiFetch(`/api/admin/courses?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      await onReload();
      notify(t.common.savedSuccess, 'success');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-950 dark:text-white">
          {t.admin.nav.courses}
        </h2>
        <button
          type="button"
          onClick={() => {
            setEditingCourseId(null);
            setShowCourseForm((v) => !v);
          }}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-indigo-600 px-4 text-xs font-semibold text-white dark:bg-violet-600"
        >
          <Plus className="h-4 w-4" />
          <span>{t.admin.createNew}</span>
        </button>
      </div>

      {showCourseForm && (
        <form
          onSubmit={saveCourse}
          className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-[#0e1428]"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              type="text"
              required
              value={titleFa}
              onChange={(e) => setTitleFa(e.target.value)}
              placeholder={isFa ? 'عنوان دوره (فارسی)' : 'Course Title (FA)'}
              className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
            />
            <input
              type="text"
              required
              dir="ltr"
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              placeholder="Course Title (EN)"
              className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
            />
            <input
              type="text"
              required
              dir="ltr"
              pattern="^[a-z0-9-]+$"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="course-slug"
              className="h-10 rounded-lg border border-slate-300 bg-white px-3 font-mono-num text-sm dark:border-slate-700 dark:bg-[#131b35]"
            />
            <input
              type="number"
              min={1000}
              dir="ltr"
              value={priceStr}
              onChange={(e) => setPriceStr(e.target.value)}
              placeholder="Price Toman (optional)"
              className="h-10 rounded-lg border border-slate-300 bg-white px-3 font-mono-num text-sm dark:border-slate-700 dark:bg-[#131b35]"
            />
            <input
              type="text"
              required
              value={shortDescFa}
              onChange={(e) => setShortDescFa(e.target.value)}
              placeholder={isFa ? 'توضیح کوتاه فارسی' : 'Short Desc (FA)'}
              className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
            />
            <input
              type="text"
              required
              dir="ltr"
              value={shortDescEn}
              onChange={(e) => setShortDescEn(e.target.value)}
              placeholder="Short Desc (EN)"
              className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
            />
            <textarea
              rows={2}
              required
              value={descriptionFa}
              onChange={(e) => setDescriptionFa(e.target.value)}
              placeholder={isFa ? 'توضیحات کامل فارسی' : 'Description (FA)'}
              className="rounded-lg border border-slate-300 bg-white p-2.5 text-sm dark:border-slate-700 dark:bg-[#131b35]"
            />
            <textarea
              rows={2}
              required
              dir="ltr"
              value={descriptionEn}
              onChange={(e) => setDescriptionEn(e.target.value)}
              placeholder="Description (EN)"
              className="rounded-lg border border-slate-300 bg-white p-2.5 text-sm dark:border-slate-700 dark:bg-[#131b35]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value as 'beginner' | 'intermediate' | 'advanced')}
              className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 dark:border-slate-700 dark:bg-[#131b35]"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
              />
              <span>{isFa ? 'منتشرشده' : 'Published'}</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={comingSoon}
                onChange={(e) => setComingSoon(e.target.checked)}
              />
              <span>{t.coursesSection.comingSoonBadge}</span>
            </label>
          </div>
          <button
            type="submit"
            className="h-10 rounded-lg bg-indigo-600 px-5 text-sm font-semibold text-white dark:bg-violet-600"
          >
            {t.admin.saveChanges}
          </button>
        </form>
      )}

      {lessonCourseId && (
        <form
          onSubmit={addLesson}
          className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-[#0e1428]"
        >
          <h3 className="text-sm font-bold">{isFa ? 'افزودن درس جدید' : 'Add Lesson'}</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              value={lesTitleFa}
              onChange={(e) => setLesTitleFa(e.target.value)}
              placeholder={isFa ? 'عنوان درس (فارسی)' : 'Lesson Title (FA)'}
              className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
            />
            <input
              type="text"
              required
              dir="ltr"
              value={lesTitleEn}
              onChange={(e) => setLesTitleEn(e.target.value)}
              placeholder="Lesson Title (EN)"
              className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
            />
            <input
              type="url"
              dir="ltr"
              value={lesVideoUrl}
              onChange={(e) => setLesVideoUrl(e.target.value)}
              placeholder="https://video.example/lesson"
              className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
            />
            <input
              type="number"
              min={1}
              dir="ltr"
              value={lesDuration}
              onChange={(e) => setLesDuration(e.target.value)}
              placeholder="Duration (minutes)"
              className="h-10 rounded-lg border border-slate-300 bg-white px-3 font-mono-num text-sm dark:border-slate-700 dark:bg-[#131b35]"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="h-9 rounded-lg bg-indigo-600 px-4 text-xs font-semibold text-white dark:bg-violet-600"
            >
              {t.common.save}
            </button>
            <button
              type="button"
              onClick={() => setLessonCourseId(null)}
              className="h-9 rounded-lg border border-slate-300 px-4 text-xs dark:border-slate-700"
            >
              {t.common.cancel}
            </button>
          </div>
        </form>
      )}

      {courses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-[#0e1428]">
          {t.coursesSection.emptyTitle}
        </div>
      ) : (
        <div className="space-y-4">
          {courses.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0e1428]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-slate-950 dark:text-white">
                    {isFa ? c.titleFa : c.titleEn}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {formatToman(c.priceToman, lang)} · {formatNumber(c.lessons?.length || 0, lang)}{' '}
                    {t.coursesSection.lessonsCount}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setLessonCourseId(c.id)}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs dark:border-slate-700"
                  >
                    + {isFa ? 'درس' : 'Lesson'}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEditCourse(c)}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs dark:border-slate-700"
                  >
                    {t.admin.edit}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCourse(c.id)}
                    className="rounded-lg border border-red-300 px-3 py-1.5 text-xs text-red-600 dark:border-red-900 dark:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminDiscountsPanel({
  discounts,
  onReload,
}: {
  discounts: DiscountCode[];
  onReload: () => Promise<void>;
}) {
  const { lang, t, apiFetch, notify } = useApp();
  const isFa = lang === 'fa';

  const [code, setCode] = useState('');
  const [type, setType] = useState<'percent' | 'fixed'>('percent');
  const [value, setValue] = useState('10');
  const [minPurchase, setMinPurchase] = useState('0');
  const [usageLimit, setUsageLimit] = useState('');
  const [expiresAt, setExpiresAt] = useState('');

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiFetch('/api/admin/discounts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: code.trim(),
        type,
        value: Number(value),
        minPurchaseToman: Number(minPurchase) || 0,
        usageLimit: usageLimit.trim() ? Number(usageLimit.trim()) : null,
        startsAt: null,
        expiresAt: expiresAt.trim() || null,
        isActive: true,
      }),
    });
    if (!res.ok) {
      notify(t.common.errorGeneric, 'error');
      return;
    }
    setCode('');
    await onReload();
    notify(t.common.savedSuccess, 'success');
  }

  async function toggleActive(d: DiscountCode) {
    await apiFetch('/api/admin/discounts', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: d.id,
        code: d.code,
        type: d.type,
        value: d.value,
        minPurchaseToman: d.minPurchaseToman,
        usageLimit: d.usageLimit,
        startsAt: d.startsAt,
        expiresAt: d.expiresAt,
        isActive: !d.isActive,
      }),
    });
    await onReload();
  }

  async function handleDelete(id: string) {
    await apiFetch(`/api/admin/discounts?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    await onReload();
  }

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-bold text-slate-950 dark:text-white">
        {t.admin.nav.discounts}
      </h2>

      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-[#0e1428]"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            dir="ltr"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="WELCOME20"
            className="h-10 rounded-lg border border-slate-300 bg-white px-3 font-mono-num text-sm uppercase dark:border-slate-700 dark:bg-[#131b35]"
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value as 'percent' | 'fixed')}
            className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
          >
            <option value="percent">{isFa ? 'درصدی (%)' : 'Percentage (%)'}</option>
            <option value="fixed">{isFa ? 'مبلغ ثابت (تومان)' : 'Fixed (Toman)'}</option>
          </select>
          <input
            type="number"
            required
            min={1}
            dir="ltr"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Value"
            className="h-10 rounded-lg border border-slate-300 bg-white px-3 font-mono-num text-sm dark:border-slate-700 dark:bg-[#131b35]"
          />
          <input
            type="number"
            min={0}
            dir="ltr"
            value={minPurchase}
            onChange={(e) => setMinPurchase(e.target.value)}
            placeholder={isFa ? 'حداقل خرید (تومان)' : 'Min purchase (Toman)'}
            className="h-10 rounded-lg border border-slate-300 bg-white px-3 font-mono-num text-sm dark:border-slate-700 dark:bg-[#131b35]"
          />
          <input
            type="number"
            min={1}
            dir="ltr"
            value={usageLimit}
            onChange={(e) => setUsageLimit(e.target.value)}
            placeholder={isFa ? 'سقف استفاده (اختیاری)' : 'Usage limit (optional)'}
            className="h-10 rounded-lg border border-slate-300 bg-white px-3 font-mono-num text-sm dark:border-slate-700 dark:bg-[#131b35]"
          />
          <input
            type="date"
            dir="ltr"
            value={expiresAt}
            onChange={(e) => setExpiresAt(e.target.value)}
            className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
          />
        </div>
        <button
          type="submit"
          className="h-10 rounded-lg bg-indigo-600 px-5 text-xs font-semibold text-white dark:bg-violet-600"
        >
          {t.admin.createNew}
        </button>
      </form>

      <div className="space-y-3">
        {discounts.map((d) => (
          <div
            key={d.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm dark:border-slate-800 dark:bg-[#0e1428]"
          >
            <div>
              <p className="font-mono-num font-bold">{d.code}</p>
              <p className="text-xs text-slate-500">
                {d.type === 'percent'
                  ? `${formatNumber(d.value, lang)}%`
                  : formatToman(d.value, lang)}{' '}
                · {isFa ? 'مصرف‌شده:' : 'Used:'} {formatNumber(d.usedCount, lang)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleActive(d)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs dark:border-slate-700"
              >
                {d.isActive ? (isFa ? 'فعال' : 'Active') : isFa ? 'غیرفعال' : 'Inactive'}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(d.id)}
                className="rounded-lg border border-red-300 px-3 py-1.5 text-xs text-red-600 dark:border-red-900 dark:text-red-400"
              >
                {t.admin.delete}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
