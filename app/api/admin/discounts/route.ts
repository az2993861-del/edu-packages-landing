import { NextRequest, NextResponse } from 'next/server';
import { getDb, generateId } from '@/lib/db';
import { logAdminActivity, requireAdmin } from '@/lib/auth';
import { mapDiscountRow } from '@/lib/queries';
import { discountUpsertSchema } from '@/lib/validation';

export async function GET(req: NextRequest) {
  const auth = requireAdmin(req);
  if (!auth.ok) return auth.response;

  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM discount_codes ORDER BY createdAt DESC')
    .all() as Record<string, unknown>[];
  return NextResponse.json({ discounts: rows.map(mapDiscountRow) });
}

export async function POST(req: NextRequest) {
  const auth = requireAdmin(req);
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const parsed = discountUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });
  }

  if (parsed.data.type === 'percent' && parsed.data.value > 100) {
    return NextResponse.json({ error: 'INVALID_PERCENT' }, { status: 400 });
  }

  const db = getDb();
  const existing = db
    .prepare('SELECT id FROM discount_codes WHERE code = ?')
    .get(parsed.data.code);
  if (existing) {
    return NextResponse.json({ error: 'DISCOUNT_CODE_EXISTS' }, { status: 409 });
  }

  const id = generateId('dsc');
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO discount_codes (
      id, code, type, value, minPurchaseToman, usageLimit, usedCount,
      startsAt, expiresAt, isActive, createdAt, updatedAt
    ) VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?)`
  ).run(
    id,
    parsed.data.code,
    parsed.data.type,
    parsed.data.value,
    parsed.data.minPurchaseToman,
    parsed.data.usageLimit,
    parsed.data.startsAt || null,
    parsed.data.expiresAt || null,
    parsed.data.isActive ? 1 : 0,
    now,
    now
  );

  logAdminActivity(auth.user.id, 'DISCOUNT_CREATED', 'discount', id, {
    code: parsed.data.code,
  });

  const row = db
    .prepare('SELECT * FROM discount_codes WHERE id = ?')
    .get(id) as Record<string, unknown>;
  return NextResponse.json({ discount: mapDiscountRow(row) }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const auth = requireAdmin(req);
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const parsed = discountUpsertSchema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });
  }

  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE discount_codes SET
      code = ?, type = ?, value = ?, minPurchaseToman = ?, usageLimit = ?,
      startsAt = ?, expiresAt = ?, isActive = ?, updatedAt = ?
     WHERE id = ?`
  ).run(
    parsed.data.code,
    parsed.data.type,
    parsed.data.value,
    parsed.data.minPurchaseToman,
    parsed.data.usageLimit,
    parsed.data.startsAt || null,
    parsed.data.expiresAt || null,
    parsed.data.isActive ? 1 : 0,
    now,
    parsed.data.id
  );

  logAdminActivity(auth.user.id, 'DISCOUNT_UPDATED', 'discount', parsed.data.id, {
    isActive: parsed.data.isActive,
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const auth = requireAdmin(req);
  if (!auth.ok) return auth.response;

  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });

  const db = getDb();
  db.prepare('DELETE FROM discount_codes WHERE id = ?').run(id);
  logAdminActivity(auth.user.id, 'DISCOUNT_DELETED', 'discount', id, {});
  return NextResponse.json({ deleted: true });
}
