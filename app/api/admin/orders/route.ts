import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb, generateId, withTransaction } from '@/lib/db';
import { logAdminActivity, requireAdmin } from '@/lib/auth';
import { hydrateOrder } from '@/lib/queries';

const orderUpdateSchema = z.object({
  orderId: z.string().trim().min(1).max(80),
  fulfillmentStatus: z.enum(['pending', 'in_progress', 'delivered', 'cancelled']),
  adminInternalNotes: z.string().trim().max(2000).optional(),
  reconcileRefund: z.boolean().optional(),
  refundReason: z.string().trim().max(400).optional(),
});

export async function GET(req: NextRequest) {
  const auth = requireAdmin(req);
  if (!auth.ok) return auth.response;

  const q = req.nextUrl.searchParams.get('q')?.trim() || '';
  const paymentStatus = req.nextUrl.searchParams.get('paymentStatus')?.trim() || '';
  const fulfillmentStatus = req.nextUrl.searchParams.get('fulfillmentStatus')?.trim() || '';

  const where: string[] = [];
  const params: string[] = [];
  if (q) {
    where.push(
      '(orderNumber LIKE ? OR customerName LIKE ? OR customerEmail LIKE ? OR customerMobile LIKE ?)'
    );
    const like = `%${q}%`;
    params.push(like, like, like, like);
  }
  if (paymentStatus && paymentStatus !== 'all') {
    where.push('paymentStatus = ?');
    params.push(paymentStatus);
  }
  if (fulfillmentStatus && fulfillmentStatus !== 'all') {
    where.push('fulfillmentStatus = ?');
    params.push(fulfillmentStatus);
  }

  const sql = `SELECT * FROM orders ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY createdAt DESC LIMIT 200`;
  const db = getDb();
  const rows = db.prepare(sql).all(...params) as Record<string, unknown>[];
  return NextResponse.json({ orders: rows.map(hydrateOrder) });
}

export async function PATCH(req: NextRequest) {
  const auth = requireAdmin(req);
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const parsed = orderUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });
  }

  const outcome = withTransaction((db) => {
    const row = db
      .prepare('SELECT * FROM orders WHERE id = ?')
      .get(parsed.data.orderId) as
      | (Record<string, unknown> & { id: string; paymentStatus: string; orderNumber: string })
      | undefined;

    if (!row) {
      return { ok: false as const, status: 404, error: 'ORDER_NOT_FOUND' };
    }

    const now = new Date().toISOString();

    // Never allow bypassing payment verification to mark unpaid orders as paid.
    // Only allow audited refund transition on an already-paid order with a documented reason.
    if (parsed.data.reconcileRefund) {
      if (row.paymentStatus !== 'paid') {
        return { ok: false as const, status: 400, error: 'ONLY_PAID_ORDERS_REFUNDABLE' };
      }
      if (!parsed.data.refundReason || parsed.data.refundReason.length < 5) {
        return { ok: false as const, status: 400, error: 'REFUND_REASON_REQUIRED' };
      }
      db.prepare("UPDATE orders SET paymentStatus = 'refunded', updatedAt = ? WHERE id = ?").run(
        now,
        row.id
      );
      const latestPay = db
        .prepare('SELECT id FROM payments WHERE orderId = ? ORDER BY createdAt DESC LIMIT 1')
        .get(row.id) as { id: string } | undefined;
      if (latestPay) {
        db.prepare("UPDATE payments SET status = 'refunded', updatedAt = ? WHERE id = ?").run(
          now,
          latestPay.id
        );
        db.prepare(
          `INSERT INTO payment_events (id, paymentId, orderId, eventType, payloadJson, createdAt)
           VALUES (?, ?, ?, 'ADMIN_REFUND_RECONCILED', ?, ?)`
        ).run(
          generateId('pev'),
          latestPay.id,
          row.id,
          JSON.stringify({ adminId: auth.user.id, reason: parsed.data.refundReason }),
          now
        );
      }
    }

    db.prepare(
      'UPDATE orders SET fulfillmentStatus = ?, adminInternalNotes = ?, updatedAt = ? WHERE id = ?'
    ).run(
      parsed.data.fulfillmentStatus,
      parsed.data.adminInternalNotes ?? null,
      now,
      row.id
    );

    const updated = db
      .prepare('SELECT * FROM orders WHERE id = ?')
      .get(row.id) as Record<string, unknown>;
    return { ok: true as const, order: hydrateOrder(updated) };
  });

  if (!outcome.ok) {
    return NextResponse.json({ error: outcome.error }, { status: outcome.status });
  }

  logAdminActivity(auth.user.id, 'ORDER_UPDATED', 'order', outcome.order.id, {
    fulfillmentStatus: parsed.data.fulfillmentStatus,
    reconcileRefund: Boolean(parsed.data.reconcileRefund),
  });

  return NextResponse.json({ order: outcome.order });
}
