import { NextRequest, NextResponse } from 'next/server';
import { getDb, generateId } from '@/lib/db';
import { logAdminActivity, requireAdmin } from '@/lib/auth';
import { getAllFaqsAdmin, getSiteSettings } from '@/lib/queries';
import { faqUpsertSchema, supportReplySchema } from '@/lib/validation';
import type { SiteSettings } from '@/lib/types';

export async function GET(req: NextRequest) {
  const auth = requireAdmin(req);
  if (!auth.ok) return auth.response;

  return NextResponse.json({
    settings: getSiteSettings(),
    faqs: getAllFaqsAdmin(),
  });
}

export async function PUT(req: NextRequest) {
  const auth = requireAdmin(req);
  if (!auth.ok) return auth.response;

  const body = (await req.json().catch(() => null)) as Partial<SiteSettings> | null;
  if (!body || typeof body !== 'object') {
    return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });
  }

  const current = getSiteSettings();
  const merged: SiteSettings = {
    ...current,
    brandNameFa: String(body.brandNameFa ?? current.brandNameFa).slice(0, 100),
    brandNameEn: String(body.brandNameEn ?? current.brandNameEn).slice(0, 100),
    logoUrl: String(body.logoUrl ?? current.logoUrl).slice(0, 300),
    defaultLanguage: body.defaultLanguage === 'en' ? 'en' : 'fa',
    showCoursesSection: Boolean(body.showCoursesSection ?? current.showCoursesSection),
    showFaqSection: Boolean(body.showFaqSection ?? current.showFaqSection),
    heroHeadlineFa: String(body.heroHeadlineFa ?? current.heroHeadlineFa).slice(0, 240),
    heroHeadlineEn: String(body.heroHeadlineEn ?? current.heroHeadlineEn).slice(0, 240),
    heroSubtitleFa: String(body.heroSubtitleFa ?? current.heroSubtitleFa).slice(0, 500),
    heroSubtitleEn: String(body.heroSubtitleEn ?? current.heroSubtitleEn).slice(0, 500),
    heroPrimaryCtaFa: String(body.heroPrimaryCtaFa ?? current.heroPrimaryCtaFa).slice(0, 80),
    heroPrimaryCtaEn: String(body.heroPrimaryCtaEn ?? current.heroPrimaryCtaEn).slice(0, 80),
    heroSecondaryCtaFa: String(body.heroSecondaryCtaFa ?? current.heroSecondaryCtaFa).slice(0, 80),
    heroSecondaryCtaEn: String(body.heroSecondaryCtaEn ?? current.heroSecondaryCtaEn).slice(0, 80),
    contactEmail: String(body.contactEmail ?? current.contactEmail).slice(0, 160),
    contactPhonePlaceholder: String(body.contactPhonePlaceholder ?? current.contactPhonePlaceholder).slice(0, 160),
    contactAddressPlaceholderFa: String(body.contactAddressPlaceholderFa ?? current.contactAddressPlaceholderFa).slice(0, 300),
    contactAddressPlaceholderEn: String(body.contactAddressPlaceholderEn ?? current.contactAddressPlaceholderEn).slice(0, 300),
    socialTelegram: String(body.socialTelegram ?? current.socialTelegram).slice(0, 250),
    socialInstagram: String(body.socialInstagram ?? current.socialInstagram).slice(0, 250),
    socialLinkedin: String(body.socialLinkedin ?? current.socialLinkedin).slice(0, 250),
    footerNoteFa: String(body.footerNoteFa ?? current.footerNoteFa).slice(0, 400),
    footerNoteEn: String(body.footerNoteEn ?? current.footerNoteEn).slice(0, 400),
    workflowSteps: Array.isArray(body.workflowSteps) && body.workflowSteps.length > 0
      ? body.workflowSteps.slice(0, 10)
      : current.workflowSteps,
  };

  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO site_settings (key, valueJson, updatedAt)
     VALUES ('main', ?, ?)
     ON CONFLICT(key) DO UPDATE SET valueJson = excluded.valueJson, updatedAt = excluded.updatedAt`
  ).run(JSON.stringify(merged), now);

  logAdminActivity(auth.user.id, 'SITE_SETTINGS_UPDATED', 'settings', 'main', {});
  return NextResponse.json({ settings: merged });
}

export async function POST(req: NextRequest) {
  const auth = requireAdmin(req);
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const parsed = faqUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });
  }

  const db = getDb();
  const now = new Date().toISOString();
  if (parsed.data.id) {
    db.prepare(
      `UPDATE faqs SET questionFa = ?, questionEn = ?, answerFa = ?, answerEn = ?, sortOrder = ?, isPublished = ?, updatedAt = ? WHERE id = ?`
    ).run(
      parsed.data.questionFa,
      parsed.data.questionEn,
      parsed.data.answerFa,
      parsed.data.answerEn,
      parsed.data.sortOrder,
      parsed.data.isPublished ? 1 : 0,
      now,
      parsed.data.id
    );
    logAdminActivity(auth.user.id, 'FAQ_UPDATED', 'faq', parsed.data.id, {});
  } else {
    const id = generateId('faq');
    db.prepare(
      `INSERT INTO faqs (id, questionFa, questionEn, answerFa, answerEn, sortOrder, isPublished, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      parsed.data.questionFa,
      parsed.data.questionEn,
      parsed.data.answerFa,
      parsed.data.answerEn,
      parsed.data.sortOrder,
      parsed.data.isPublished ? 1 : 0,
      now,
      now
    );
    logAdminActivity(auth.user.id, 'FAQ_CREATED', 'faq', id, {});
  }

  return NextResponse.json({ faqs: getAllFaqsAdmin() });
}

export async function PATCH(req: NextRequest) {
  const auth = requireAdmin(req);
  if (!auth.ok) return auth.response;

  const ticketId = req.nextUrl.searchParams.get('ticketId');
  if (!ticketId) return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });

  const body = await req.json().catch(() => null);
  const parsed = supportReplySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });
  }

  const db = getDb();
  db.prepare(
    'UPDATE support_requests SET status = ?, adminReply = ?, updatedAt = ? WHERE id = ?'
  ).run(parsed.data.status, parsed.data.adminReply, new Date().toISOString(), ticketId);

  logAdminActivity(auth.user.id, 'SUPPORT_REPLIED', 'support', ticketId, {
    status: parsed.data.status,
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const auth = requireAdmin(req);
  if (!auth.ok) return auth.response;

  const faqId = req.nextUrl.searchParams.get('faqId');
  if (!faqId) return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });

  const db = getDb();
  db.prepare('DELETE FROM faqs WHERE id = ?').run(faqId);
  logAdminActivity(auth.user.id, 'FAQ_DELETED', 'faq', faqId, {});
  return NextResponse.json({ faqs: getAllFaqsAdmin() });
}
