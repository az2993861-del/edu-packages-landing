import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb, generateId } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { mapProductRow } from '@/lib/queries';

const cartMutationSchema = z.object({
  productId: z.string().trim().min(1).max(80),
  quantity: z.number().int().min(1).max(50),
  mode: z.enum(['add', 'set']).optional(),
});

function loadUserCart(userId: string) {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT ci.id as cartItemId, ci.quantity, p.*
       FROM cart_items ci
       JOIN products p ON p.id = ci.productId
       WHERE ci.userId = ? AND p.isPublished = 1
       ORDER BY ci.createdAt ASC`
    )
    .all(userId) as Record<string, unknown>[];

  return rows.map((r) => ({
    id: String(r.cartItemId),
    productId: String(r.id),
    quantity: Number(r.quantity),
    product: mapProductRow(r),
  }));
}

export async function GET(req: NextRequest) {
  const auth = requireUser(req);
  if (!auth.ok) return auth.response;
  const items = loadUserCart(auth.user.id);
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const auth = requireUser(req);
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const parsed = cartMutationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });
  }

  const db = getDb();
  const product = db
    .prepare('SELECT id, isPublished FROM products WHERE id = ?')
    .get(parsed.data.productId) as { id: string; isPublished: number } | undefined;

  if (!product || !product.isPublished) {
    return NextResponse.json({ error: 'PRODUCT_NOT_FOUND' }, { status: 404 });
  }

  const now = new Date().toISOString();
  const existing = db
    .prepare('SELECT id, quantity FROM cart_items WHERE userId = ? AND productId = ?')
    .get(auth.user.id, parsed.data.productId) as
    | { id: string; quantity: number }
    | undefined;

  if (existing) {
    const nextQty =
      parsed.data.mode === 'set'
        ? parsed.data.quantity
        : Math.min(50, existing.quantity + parsed.data.quantity);
    db.prepare('UPDATE cart_items SET quantity = ?, updatedAt = ? WHERE id = ?').run(
      nextQty,
      now,
      existing.id
    );
  } else {
    db.prepare(
      'INSERT INTO cart_items (id, userId, productId, quantity, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(
      generateId('crt'),
      auth.user.id,
      parsed.data.productId,
      parsed.data.quantity,
      now,
      now
    );
  }

  return NextResponse.json({ items: loadUserCart(auth.user.id) });
}

export async function DELETE(req: NextRequest) {
  const auth = requireUser(req);
  if (!auth.ok) return auth.response;

  const productId = req.nextUrl.searchParams.get('productId');
  const db = getDb();
  if (productId) {
    db.prepare('DELETE FROM cart_items WHERE userId = ? AND productId = ?').run(
      auth.user.id,
      productId
    );
  } else {
    db.prepare('DELETE FROM cart_items WHERE userId = ?').run(auth.user.id);
  }

  return NextResponse.json({ items: loadUserCart(auth.user.id) });
}
