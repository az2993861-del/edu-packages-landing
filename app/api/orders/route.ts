import { NextRequest, NextResponse } from 'next/server';
import { getDb, generateId, withTransaction } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { checkoutCreateOrderSchema } from '@/lib/validation';
import { evaluateDiscountCode, hydrateOrder } from '@/lib/queries';

export async function GET(req: NextRequest) {
  const auth = requireUser(req);
  if (!auth.ok) return auth.response;

  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM orders WHERE userId = ? ORDER BY createdAt DESC')
    .all(auth.user.id) as Record<string, unknown>[];

  return NextResponse.json({
    orders: rows.map(hydrateOrder),
  });
}

export async function POST(req: NextRequest) {
  const auth = requireUser(req);
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const parsed = checkoutCreateOrderSchema.safeParse(body);
  if (!parsed.success) {
    const mobileErr = parsed.error.issues.some((i) => i.message === 'INVALID_MOBILE');
    return NextResponse.json(
      { error: mobileErr ? 'INVALID_MOBILE' : 'INVALID_INPUT' },
      { status: 400 }
    );
  }

  const outcome = withTransaction((db) => {
    // Duplicate submission protection via idempotency key scoped to user
    const existingOrder = db
      .prepare('SELECT * FROM orders WHERE idempotencyKey = ? AND userId = ?')
      .get(parsed.data.idempotencyKey, auth.user.id) as Record<string, unknown> | undefined;

    if (existingOrder) {
      return { ok: true as const, order: hydrateOrder(existingOrder), deduplicated: true };
    }

    // Recalculate every line item strictly from database truth
    let subtotalToman = 0;
    const resolvedItems: {
      productId: string;
      titleFa: string;
      titleEn: string;
      unitPriceToman: number;
      quantity: number;
      lineTotalToman: number;
    }[] = [];

    for (const item of parsed.data.items) {
      const prod = db
        .prepare(
          'SELECT id, titleFa, titleEn, priceToman, isPublished FROM products WHERE id = ?'
        )
        .get(item.productId) as
        | {
            id: string;
            titleFa: string;
            titleEn: string;
            priceToman: number | null;
            isPublished: number;
          }
        | undefined;

      if (!prod || !prod.isPublished) {
        return { ok: false as const, status: 404, error: 'PRODUCT_NOT_FOUND' };
      }
      if (prod.priceToman === null || prod.priceToman <= 0) {
        return { ok: false as const, status: 400, error: 'PRODUCT_PRICE_UNCONFIGURED' };
      }

      const lineTotal = prod.priceToman * item.quantity;
      subtotalToman += lineTotal;
      resolvedItems.push({
        productId: prod.id,
        titleFa: prod.titleFa,
        titleEn: prod.titleEn,
        unitPriceToman: prod.priceToman,
        quantity: item.quantity,
        lineTotalToman: lineTotal,
      });
    }

    let appliedDiscountCode: string | null = null;
    let appliedDiscountId: string | null = null;
    let discountAmountToman = 0;

    if (parsed.data.discountCode && parsed.data.discountCode.trim().length > 0) {
      const evalResult = evaluateDiscountCode(parsed.data.discountCode, subtotalToman);
      if (!evalResult.valid) {
        return { ok: false as const, status: 400, error: evalResult.reason };
      }
      appliedDiscountCode = evalResult.discount.code;
      appliedDiscountId = evalResult.discount.id;
      discountAmountToman = evalResult.discountAmountToman;
    }

    const totalToman = Math.max(0, subtotalToman - discountAmountToman);
    const now = new Date().toISOString();
    const orderId = generateId('ord');
    const seqRow = db.prepare('SELECT COUNT(*) as cnt FROM orders').get() as { cnt: number };
    const orderNumber = `TLY-${new Date().getFullYear()}-${1001 + seqRow.cnt}`;

    db.prepare(
      `INSERT INTO orders (
        id, orderNumber, userId, customerName, customerEmail, customerMobile,
        billingCompany, billingAddress, orderNotes, subtotalToman, discountCode,
        discountAmountToman, totalToman, paymentStatus, fulfillmentStatus,
        adminInternalNotes, idempotencyKey, termsAcceptedAt, createdAt, updatedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 'pending', NULL, ?, ?, ?, ?)`
    ).run(
      orderId,
      orderNumber,
      auth.user.id,
      parsed.data.customerName,
      parsed.data.customerEmail,
      parsed.data.customerMobile,
      parsed.data.billingCompany || null,
      parsed.data.billingAddress || null,
      parsed.data.orderNotes || null,
      subtotalToman,
      appliedDiscountCode,
      discountAmountToman,
      totalToman,
      parsed.data.idempotencyKey,
      now,
      now,
      now
    );

    const insertItem = db.prepare(
      `INSERT INTO order_items (
        id, orderId, productId, courseId, titleSnapshotFa, titleSnapshotEn,
        unitPriceToman, quantity, lineTotalToman
      ) VALUES (?, ?, ?, NULL, ?, ?, ?, ?, ?)`
    );
    for (const ri of resolvedItems) {
      insertItem.run(
        generateId('oit'),
        orderId,
        ri.productId,
        ri.titleFa,
        ri.titleEn,
        ri.unitPriceToman,
        ri.quantity,
        ri.lineTotalToman
      );
    }

    if (appliedDiscountId) {
      db.prepare('UPDATE discount_codes SET usedCount = usedCount + 1, updatedAt = ? WHERE id = ?').run(
        now,
        appliedDiscountId
      );
      db.prepare(
        `INSERT INTO discount_redemptions (id, discountId, orderId, userId, discountAmountToman, redeemedAt)
         VALUES (?, ?, ?, ?, ?, ?)`
      ).run(
        generateId('drd'),
        appliedDiscountId,
        orderId,
        auth.user.id,
        discountAmountToman,
        now
      );
    }

    // Clear user's persisted cart after successful order creation
    db.prepare('DELETE FROM cart_items WHERE userId = ?').run(auth.user.id);

    const createdRow = db
      .prepare('SELECT * FROM orders WHERE id = ?')
      .get(orderId) as Record<string, unknown>;
    return { ok: true as const, order: hydrateOrder(createdRow), deduplicated: false };
  });

  if (!outcome.ok) {
    return NextResponse.json({ error: outcome.error }, { status: outcome.status });
  }

  return NextResponse.json(
    { order: outcome.order, deduplicated: outcome.deduplicated },
    { status: outcome.deduplicated ? 200 : 201 }
  );
}
