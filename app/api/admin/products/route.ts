import { NextRequest, NextResponse } from 'next/server';
import { getDb, generateId } from '@/lib/db';
import { logAdminActivity, requireAdmin } from '@/lib/auth';
import { getAllProductsAdmin, getProductCategories, mapProductRow } from '@/lib/queries';
import { productUpsertSchema } from '@/lib/validation';

export async function GET(req: NextRequest) {
  const auth = requireAdmin(req);
  if (!auth.ok) return auth.response;

  return NextResponse.json({
    products: getAllProductsAdmin(),
    categories: getProductCategories(),
  });
}

export async function POST(req: NextRequest) {
  const auth = requireAdmin(req);
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const parsed = productUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'INVALID_INPUT', details: parsed.error.flatten() }, { status: 400 });
  }

  const db = getDb();
  const duplicateSlug = db
    .prepare('SELECT id FROM products WHERE slug = ?')
    .get(parsed.data.slug);
  if (duplicateSlug) {
    return NextResponse.json({ error: 'SLUG_EXISTS' }, { status: 409 });
  }

  const id = generateId('prod');
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO products (
      id, categoryId, slug, titleFa, titleEn, shortDescFa, shortDescEn,
      descriptionFa, descriptionEn, priceToman, isPublished, isFeatured,
      productType, featuresFaJson, featuresEnJson, deliverablesFaJson, deliverablesEnJson,
      targetAudienceFa, targetAudienceEn, imageUrl, createdAt, updatedAt
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    parsed.data.categoryId || null,
    parsed.data.slug,
    parsed.data.titleFa,
    parsed.data.titleEn,
    parsed.data.shortDescFa,
    parsed.data.shortDescEn,
    parsed.data.descriptionFa,
    parsed.data.descriptionEn,
    parsed.data.priceToman,
    parsed.data.isPublished ? 1 : 0,
    parsed.data.isFeatured ? 1 : 0,
    parsed.data.productType,
    JSON.stringify(parsed.data.featuresFa),
    JSON.stringify(parsed.data.featuresEn),
    JSON.stringify(parsed.data.deliverablesFa),
    JSON.stringify(parsed.data.deliverablesEn),
    parsed.data.targetAudienceFa,
    parsed.data.targetAudienceEn,
    parsed.data.imageUrl || '/images/package_showcase.jpg',
    now,
    now
  );

  logAdminActivity(auth.user.id, 'PRODUCT_CREATED', 'product', id, {
    slug: parsed.data.slug,
    priceToman: parsed.data.priceToman,
  });

  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as Record<string, unknown>;
  return NextResponse.json({ product: mapProductRow(row) }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const auth = requireAdmin(req);
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const parsed = productUpsertSchema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });
  }

  const db = getDb();
  const existing = db.prepare('SELECT id FROM products WHERE id = ?').get(parsed.data.id);
  if (!existing) {
    return NextResponse.json({ error: 'PRODUCT_NOT_FOUND' }, { status: 404 });
  }

  const now = new Date().toISOString();
  db.prepare(
    `UPDATE products SET
      categoryId = ?, slug = ?, titleFa = ?, titleEn = ?, shortDescFa = ?, shortDescEn = ?,
      descriptionFa = ?, descriptionEn = ?, priceToman = ?, isPublished = ?, isFeatured = ?,
      productType = ?, featuresFaJson = ?, featuresEnJson = ?, deliverablesFaJson = ?, deliverablesEnJson = ?,
      targetAudienceFa = ?, targetAudienceEn = ?, imageUrl = ?, updatedAt = ?
     WHERE id = ?`
  ).run(
    parsed.data.categoryId || null,
    parsed.data.slug,
    parsed.data.titleFa,
    parsed.data.titleEn,
    parsed.data.shortDescFa,
    parsed.data.shortDescEn,
    parsed.data.descriptionFa,
    parsed.data.descriptionEn,
    parsed.data.priceToman,
    parsed.data.isPublished ? 1 : 0,
    parsed.data.isFeatured ? 1 : 0,
    parsed.data.productType,
    JSON.stringify(parsed.data.featuresFa),
    JSON.stringify(parsed.data.featuresEn),
    JSON.stringify(parsed.data.deliverablesFa),
    JSON.stringify(parsed.data.deliverablesEn),
    parsed.data.targetAudienceFa,
    parsed.data.targetAudienceEn,
    parsed.data.imageUrl || '/images/package_showcase.jpg',
    now,
    parsed.data.id
  );

  logAdminActivity(auth.user.id, 'PRODUCT_UPDATED', 'product', parsed.data.id, {
    priceToman: parsed.data.priceToman,
    isPublished: parsed.data.isPublished,
  });

  const row = db
    .prepare('SELECT * FROM products WHERE id = ?')
    .get(parsed.data.id) as Record<string, unknown>;
  return NextResponse.json({ product: mapProductRow(row) });
}

export async function DELETE(req: NextRequest) {
  const auth = requireAdmin(req);
  if (!auth.ok) return auth.response;

  const id = req.nextUrl.searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });
  }

  const db = getDb();
  const existing = db.prepare('SELECT id, slug FROM products WHERE id = ?').get(id) as
    | { id: string; slug: string }
    | undefined;
  if (!existing) {
    return NextResponse.json({ error: 'PRODUCT_NOT_FOUND' }, { status: 404 });
  }

  // Archive if referenced by orders, otherwise delete
  const orderRef = db
    .prepare('SELECT COUNT(*) as cnt FROM order_items WHERE productId = ?')
    .get(id) as { cnt: number };

  if (orderRef.cnt > 0) {
    db.prepare('UPDATE products SET isPublished = 0, updatedAt = ? WHERE id = ?').run(
      new Date().toISOString(),
      id
    );
    logAdminActivity(auth.user.id, 'PRODUCT_ARCHIVED', 'product', id, { slug: existing.slug });
    return NextResponse.json({ archived: true });
  }

  db.prepare('DELETE FROM products WHERE id = ?').run(id);
  logAdminActivity(auth.user.id, 'PRODUCT_DELETED', 'product', id, { slug: existing.slug });
  return NextResponse.json({ deleted: true });
}
