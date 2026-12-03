import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb, generateId, withTransaction } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { getPaymentGateway } from '@/lib/payment/zarinpal';
import { hydrateOrder } from '@/lib/queries';

const verifySchema = z.object({
  orderId: z.string().trim().min(1).max(80).optional(),
  authority: z.string().trim().min(1).max(120),
  statusParam: z.string().trim().max(20),
});

export async function POST(req: NextRequest) {
  const auth = requireUser(req);
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const parsed = verifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });
  }

  const db = getDb();
  const payment = db
    .prepare('SELECT * FROM payments WHERE authority = ? AND userId = ?')
    .get(parsed.data.authority, auth.user.id) as
    | {
        id: string;
        orderId: string;
        amountToman: number;
        status: string;
        refId: string | null;
      }
    | undefined;

  if (!payment) {
    return NextResponse.json({ error: 'PAYMENT_NOT_FOUND' }, { status: 404 });
  }

  const orderRow = db
    .prepare('SELECT * FROM orders WHERE id = ? AND userId = ?')
    .get(payment.orderId, auth.user.id) as
    | (Record<string, unknown> & { id: string; totalToman: number; paymentStatus: string })
    | undefined;

  if (!orderRow) {
    return NextResponse.json({ error: 'ORDER_NOT_FOUND' }, { status: 404 });
  }

  // Prevent duplicate payment confirmation
  if (orderRow.paymentStatus === 'paid' && payment.status === 'paid') {
    return NextResponse.json({
      status: 'paid',
      alreadyVerified: true,
      order: hydrateOrder(orderRow),
    });
  }

  const now = new Date().toISOString();

  // If bank redirected with Status !== OK, record cancellation without trusting redirect for success
  if (parsed.data.statusParam.toUpperCase() !== 'OK') {
    const cancelledOrder = withTransaction((tx) => {
      tx.prepare("UPDATE payments SET status = 'cancelled', gatewayMessage = 'USER_CANCELLED', updatedAt = ? WHERE id = ?").run(
        now,
        payment.id
      );
      tx.prepare("UPDATE orders SET paymentStatus = 'cancelled', updatedAt = ? WHERE id = ?").run(
        now,
        orderRow.id
      );
      tx.prepare(
        `INSERT INTO payment_events (id, paymentId, orderId, eventType, payloadJson, createdAt)
         VALUES (?, ?, ?, 'CALLBACK_CANCELLED', ?, ?)`
      ).run(
        generateId('pev'),
        payment.id,
        orderRow.id,
        JSON.stringify({ statusParam: parsed.data.statusParam }),
        now
      );
      const updated = tx.prepare('SELECT * FROM orders WHERE id = ?').get(orderRow.id) as Record<
        string,
        unknown
      >;
      return hydrateOrder(updated);
    });

    return NextResponse.json({
      status: 'cancelled',
      order: cancelledOrder,
    });
  }

  // Server-side cryptographic verification with Zarinpal using authoritative order.totalToman
  const gateway = getPaymentGateway('zarinpal');
  const verifyResult = await gateway.verify({
    authority: parsed.data.authority,
    expectedAmountToman: orderRow.totalToman,
  });

  if (!verifyResult.verified) {
    const failedOrder = withTransaction((tx) => {
      tx.prepare(
        `UPDATE payments SET status = 'failed', gatewayCode = ?, gatewayMessage = ?, updatedAt = ? WHERE id = ?`
      ).run(verifyResult.gatewayCode ?? -1, verifyResult.message, now, payment.id);
      tx.prepare("UPDATE orders SET paymentStatus = 'failed', updatedAt = ? WHERE id = ?").run(
        now,
        orderRow.id
      );
      tx.prepare(
        `INSERT INTO payment_events (id, paymentId, orderId, eventType, payloadJson, createdAt)
         VALUES (?, ?, ?, 'VERIFY_FAILED', ?, ?)`
      ).run(generateId('pev'), payment.id, orderRow.id, JSON.stringify(verifyResult), now);
      const updated = tx.prepare('SELECT * FROM orders WHERE id = ?').get(orderRow.id) as Record<
        string,
        unknown
      >;
      return hydrateOrder(updated);
    });

    return NextResponse.json(
      {
        status: 'failed',
        message: verifyResult.message,
        order: failedOrder,
      },
      { status: 400 }
    );
  }

  const paidOrder = withTransaction((tx) => {
    tx.prepare(
      `UPDATE payments SET status = 'paid', refId = ?, cardPan = ?, gatewayCode = ?, gatewayMessage = ?, verifiedAt = ?, updatedAt = ? WHERE id = ?`
    ).run(
      verifyResult.refId || null,
      verifyResult.cardPan || null,
      verifyResult.gatewayCode ?? 100,
      verifyResult.message,
      now,
      now,
      payment.id
    );
    tx.prepare("UPDATE orders SET paymentStatus = 'paid', updatedAt = ? WHERE id = ?").run(
      now,
      orderRow.id
    );
    tx.prepare(
      `INSERT INTO payment_events (id, paymentId, orderId, eventType, payloadJson, createdAt)
       VALUES (?, ?, ?, 'VERIFY_SUCCESS', ?, ?)`
    ).run(generateId('pev'), payment.id, orderRow.id, JSON.stringify(verifyResult), now);

    // Unlock any course enrollments linked to order_items
    const courseItems = tx
      .prepare('SELECT courseId FROM order_items WHERE orderId = ? AND courseId IS NOT NULL')
      .all(orderRow.id) as { courseId: string }[];
    for (const ci of courseItems) {
      tx.prepare(
        `INSERT OR IGNORE INTO enrollments (id, userId, courseId, orderId, status, enrolledAt)
         VALUES (?, ?, ?, ?, 'active', ?)`
      ).run(generateId('enr'), auth.user.id, ci.courseId, orderRow.id, now);
    }

    const updated = tx.prepare('SELECT * FROM orders WHERE id = ?').get(orderRow.id) as Record<
      string,
      unknown
    >;
    return hydrateOrder(updated);
  });

  return NextResponse.json({
    status: 'paid',
    alreadyVerified: Boolean(verifyResult.alreadyVerified),
    order: paidOrder,
  });
}
