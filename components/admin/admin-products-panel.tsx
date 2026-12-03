'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Plus, Trash2, Upload } from 'lucide-react';
import { useApp } from '@/components/providers/app-providers';
import { formatToman } from '@/lib/format';
import type { Product, ProductCategory } from '@/lib/types';

export function AdminProductsPanel({
  products,
  categories,
  onReload,
}: {
  products: Product[];
  categories: ProductCategory[];
  onReload: () => Promise<void>;
}) {
  const { lang, t, apiFetch, notify } = useApp();
  const isFa = lang === 'fa';

  const [editing, setEditing] = useState<Product | null>(null);
  const [creating, setCreating] = useState(false);

  const [titleFa, setTitleFa] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [slug, setSlug] = useState('');
  const [shortDescFa, setShortDescFa] = useState('');
  const [shortDescEn, setShortDescEn] = useState('');
  const [descriptionFa, setDescriptionFa] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [priceStr, setPriceStr] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [featuresFaText, setFeaturesFaText] = useState('');
  const [featuresEnText, setFeaturesEnText] = useState('');
  const [deliverablesFaText, setDeliverablesFaText] = useState('');
  const [deliverablesEnText, setDeliverablesEnText] = useState('');
  const [targetAudienceFa, setTargetAudienceFa] = useState('');
  const [targetAudienceEn, setTargetAudienceEn] = useState('');
  const [imageUrl, setImageUrl] = useState('/images/package_showcase.jpg');
  const [categoryId, setCategoryId] = useState<string>('');
  const [uploading, setUploading] = useState(false);

  function openEdit(p: Product) {
    setCreating(false);
    setEditing(p);
    setTitleFa(p.titleFa);
    setTitleEn(p.titleEn);
    setSlug(p.slug);
    setShortDescFa(p.shortDescFa);
    setShortDescEn(p.shortDescEn);
    setDescriptionFa(p.descriptionFa);
    setDescriptionEn(p.descriptionEn);
    setPriceStr(p.priceToman !== null ? String(p.priceToman) : '');
    setIsPublished(p.isPublished);
    setIsFeatured(p.isFeatured);
    setFeaturesFaText(p.featuresFa.join('\n'));
    setFeaturesEnText(p.featuresEn.join('\n'));
    setDeliverablesFaText(p.deliverablesFa.join('\n'));
    setDeliverablesEnText(p.deliverablesEn.join('\n'));
    setTargetAudienceFa(p.targetAudienceFa);
    setTargetAudienceEn(p.targetAudienceEn);
    setImageUrl(p.imageUrl);
    setCategoryId(p.categoryId || '');
  }

  function openNew() {
    setEditing(null);
    setCreating(true);
    setTitleFa('');
    setTitleEn('');
    setSlug('');
    setShortDescFa('');
    setShortDescEn('');
    setDescriptionFa('');
    setDescriptionEn('');
    setPriceStr('');
    setIsPublished(true);
    setIsFeatured(false);
    setFeaturesFaText('');
    setFeaturesEnText('');
    setDeliverablesFaText('');
    setDeliverablesEnText('');
    setTargetAudienceFa('');
    setTargetAudienceEn('');
    setImageUrl('/images/package_showcase.jpg');
    setCategoryId(categories[0]?.id || '');
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await apiFetch('/api/admin/upload', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        notify(t.common.errorGeneric, 'error');
        return;
      }
      setImageUrl(data.url);
      notify(t.common.savedSuccess, 'success');
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const parsedPrice = priceStr.trim() === '' ? null : Number(priceStr.trim());
    const payload = {
      ...(editing ? { id: editing.id } : {}),
      categoryId: categoryId || null,
      slug: slug.trim(),
      titleFa,
      titleEn,
      shortDescFa,
      shortDescEn,
      descriptionFa,
      descriptionEn,
      priceToman: parsedPrice,
      isPublished,
      isFeatured,
      productType: 'package' as const,
      featuresFa: featuresFaText.split('\n').map((s) => s.trim()).filter(Boolean),
      featuresEn: featuresEnText.split('\n').map((s) => s.trim()).filter(Boolean),
      deliverablesFa: deliverablesFaText.split('\n').map((s) => s.trim()).filter(Boolean),
      deliverablesEn: deliverablesEnText.split('\n').map((s) => s.trim()).filter(Boolean),
      targetAudienceFa,
      targetAudienceEn,
      imageUrl,
    };

    const res = await apiFetch('/api/admin/products', {
      method: editing ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      notify(t.common.errorGeneric, 'error');
      return;
    }

    setEditing(null);
    setCreating(false);
    await onReload();
    notify(t.common.savedSuccess, 'success');
  }

  async function handleDelete(id: string) {
    const res = await apiFetch(`/api/admin/products?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      await onReload();
      notify(t.common.savedSuccess, 'success');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-slate-950 dark:text-white">
          {t.admin.nav.products}
        </h2>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-indigo-600 px-4 text-xs font-semibold text-white dark:bg-violet-600"
        >
          <Plus className="h-4 w-4" />
          <span>{t.admin.createNew}</span>
        </button>
      </div>

      {(editing || creating) && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-[#0e1428]"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium">{isFa ? 'عنوان فارسی' : 'Persian Title'}</label>
              <input
                type="text"
                required
                value={titleFa}
                onChange={(e) => setTitleFa(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium">{isFa ? 'عنوان انگلیسی' : 'English Title'}</label>
              <input
                type="text"
                required
                dir="ltr"
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium">Slug</label>
              <input
                type="text"
                required
                dir="ltr"
                pattern="^[a-z0-9-]+$"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono-num text-sm dark:border-slate-700 dark:bg-[#131b35]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium">
                {isFa ? 'قیمت به تومان (خالی = در انتظار تنظیم)' : 'Price in Toman (blank = unconfigured)'}
              </label>
              <input
                type="number"
                min={1000}
                dir="ltr"
                value={priceStr}
                onChange={(e) => setPriceStr(e.target.value)}
                placeholder="e.g. 12500000"
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono-num text-sm dark:border-slate-700 dark:bg-[#131b35]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium">{isFa ? 'توضیح کوتاه فارسی' : 'Short Desc (FA)'}</label>
              <input
                type="text"
                required
                value={shortDescFa}
                onChange={(e) => setShortDescFa(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium">{isFa ? 'توضیح کوتاه انگلیسی' : 'Short Desc (EN)'}</label>
              <input
                type="text"
                required
                dir="ltr"
                value={shortDescEn}
                onChange={(e) => setShortDescEn(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium">{isFa ? 'شرح کامل فارسی' : 'Full Description (FA)'}</label>
              <textarea
                rows={3}
                required
                value={descriptionFa}
                onChange={(e) => setDescriptionFa(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm dark:border-slate-700 dark:bg-[#131b35]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium">{isFa ? 'شرح کامل انگلیسی' : 'Full Description (EN)'}</label>
              <textarea
                rows={3}
                required
                dir="ltr"
                value={descriptionEn}
                onChange={(e) => setDescriptionEn(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm dark:border-slate-700 dark:bg-[#131b35]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium">{isFa ? 'امکانات فارسی (هر خط یک مورد)' : 'Features FA (1 per line)'}</label>
              <textarea
                rows={3}
                value={featuresFaText}
                onChange={(e) => setFeaturesFaText(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs dark:border-slate-700 dark:bg-[#131b35]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium">{isFa ? 'امکانات انگلیسی (هر خط یک مورد)' : 'Features EN (1 per line)'}</label>
              <textarea
                rows={3}
                dir="ltr"
                value={featuresEnText}
                onChange={(e) => setFeaturesEnText(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs dark:border-slate-700 dark:bg-[#131b35]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium">{isFa ? 'موارد تحویلی فارسی (هر خط یک مورد)' : 'Deliverables FA'}</label>
              <textarea
                rows={3}
                value={deliverablesFaText}
                onChange={(e) => setDeliverablesFaText(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs dark:border-slate-700 dark:bg-[#131b35]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium">{isFa ? 'موارد تحویلی انگلیسی (هر خط یک مورد)' : 'Deliverables EN'}</label>
              <textarea
                rows={3}
                dir="ltr"
                value={deliverablesEnText}
                onChange={(e) => setDeliverablesEnText(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs dark:border-slate-700 dark:bg-[#131b35]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium">{isFa ? 'مخاطب هدف فارسی' : 'Audience FA'}</label>
              <input
                type="text"
                value={targetAudienceFa}
                onChange={(e) => setTargetAudienceFa(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium">{isFa ? 'مخاطب هدف انگلیسی' : 'Audience EN'}</label>
              <input
                type="text"
                dir="ltr"
                value={targetAudienceEn}
                onChange={(e) => setTargetAudienceEn(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#131b35]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
              />
              <span>{isFa ? 'منتشرشده در سایت' : 'Published'}</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
              />
              <span>{isFa ? 'محصول اصلی (Featured)' : 'Featured Package'}</span>
            </label>

            <label className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 px-3 text-xs font-medium cursor-pointer dark:border-slate-700">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploading ? t.common.loading : isFa ? 'آپلود تصویر' : 'Upload Image'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="h-10 rounded-lg bg-indigo-600 px-5 text-sm font-semibold text-white dark:bg-violet-600"
            >
              {t.admin.saveChanges}
            </button>
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setCreating(false);
              }}
              className="h-10 rounded-lg border border-slate-300 px-4 text-sm dark:border-slate-700"
            >
              {t.common.cancel}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {products.map((prod) => (
          <div
            key={prod.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0e1428]"
          >
            <div className="flex gap-4">
              <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                <Image
                  src={prod.imageUrl || '/images/package_showcase.jpg'}
                  alt={isFa ? prod.titleFa : prod.titleEn}
                  fill
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-bold text-slate-950 dark:text-white">
                  {isFa ? prod.titleFa : prod.titleEn}
                </h3>
                <p className="mt-1 font-mono-num text-sm font-semibold text-indigo-700 dark:text-amber-300">
                  {formatToman(prod.priceToman, lang)}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {prod.isPublished ? (isFa ? 'منتشرشده' : 'Published') : isFa ? 'پیش‌نویس' : 'Unpublished'}
                </p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
              <button
                type="button"
                onClick={() => openEdit(prod)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium dark:border-slate-700"
              >
                {t.admin.edit}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(prod.id)}
                className="inline-flex items-center gap-1 rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-600 dark:border-red-900 dark:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{t.admin.delete}</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
