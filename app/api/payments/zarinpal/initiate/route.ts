import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb, generateId } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { getPaymentGateway } from '@/lib/payment/zarinpal';

const initiateSchema = z.object({
  orderId: z.string().trim().min(1).max(80),
});

export async function POST(req: NextRequest) {
  const auth = requireUser(req);
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const parsed = initiateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });
  }

  const db = getDb();
  const order = db
    .prepare('SELECT * FROM orders WHERE id = ? AND userId = ?')
    .get(parsed.data.orderId, auth.user.id) as
    | {
        id: string;
        orderNumber: string;
        totalToman: number;
        paymentStatus: string;
        customerEmail: string;
        customerMobile: string;
      }
    | undefined;

  if (!order) {
    return NextResponse.json({ error: 'ORDER_NOT_FOUND' }, { status: 404 });
  }

  if (order.paymentStatus === 'paid') {
    return NextResponse.json({ error: 'ORDER_ALREADY_PAID' }, { status: 409 });
  }

  if (order.totalToman <= 0) {
    return NextResponse.json({ error: 'INVALID_ORDER_AMOUNT' }, { status: 400 });
  }

  const baseUrl =
    process.env.APP_URL?.trim().replace(/\/$/, '') ||
    `${req.nextUrl.protocol}//${req.nextUrl.host}`;
  const callbackUrl = `${baseUrl}/payment/callback?orderId=${encodeURIComponent(order.id)}`;

  const gateway = getPaymentGateway('zarinpal');
  const initResult = await gateway.initiate({
    orderId: order.id,
    orderNumber: order.orderNumber,
    amountToman: order.totalToman,
    description: `Talayaban Order ${order.orderNumber}`,
    callbackUrl,
    email: order.customerEmail,
    mobile: order.customerMobile,
  });

  const now = new Date().toISOString();
  const paymentId = generateId('pay');

  if (!initResult.configured) {
    db.prepare(
      `INSERT INTO payments (
        id, orderId, userId, provider, mode, authority, refId, cardPan, amountToman,
        status, gatewayCode, gatewayMessage, verifiedAt, createdAt, updatedAt
      ) VALUES (?, ?, ?, 'zarinpal', 'unconfigured', NULL, NULL, NULL, ?, 'pending', NULL, ?, NULL, ?, ?)`
    ).run(
      paymentId,
      order.id,
      auth.user.id,
      order.totalToman,
      initResult.message,
      now,
      now
    );

    db.prepare(
      `INSERT INTO payment_events (id, paymentId, orderId, eventType, payloadJson, createdAt)
       VALUES (?, ?, ?, 'INITIATE_UNCONFIGURED', ?, ?)`
    ).run(generateId('pev'), paymentId, order.id, JSON.stringify(initResult), now);

    return NextResponse.json({
      configured: false,
      mode: 'unconfigured',
      orderId: order.id,
      orderNumber: order.orderNumber,
      paymentId,
      message: initResult.message,
    });
  }

  if (!initResult.authority || !initResult.redirectUrl) {
    db.prepare(
      `INSERT INTO payments (
        id, orderId, userId, provider, mode, authority, refId, cardPan, amountToman,
        status, gatewayCode, gatewayMessage, verifiedAt, createdAt, updatedAt
      ) VALUES (?, ?, ?, 'zarinpal', ?, NULL, NULL, NULL, ?, 'failed', ?, ?, NULL, ?, ?)`
    ).run(
      paymentId,
      order.id,
      auth.user.id,
      initResult.mode,
      order.totalToman,
      initResult.gatewayCode ?? -1,
      initResult.message,
      now,
      now
    );
    db.prepare("UPDATE orders SET paymentStatus = 'failed', updatedAt = ? WHERE id = ?").run(
      now,
      order.id
    );
    db.prepare(
      `INSERT INTO payment_events (id, paymentId, orderId, eventType, payloadJson, createdAt)
       VALUES (?, ?, ?, 'INITIATE_FAILED', ?, ?)`
    ).run(generateId('pev'), paymentId, order.id, JSON.stringify(initResult), now);

    return NextResponse.json(
      { error: 'PAYMENT_INITIATE_FAILED', gatewayMessage: initResult.message },
      { status: 502 }
    );
  }

  db.prepare(
    `INSERT INTO payments (
      id, orderId, userId, provider, mode, authority, refId, cardPan, amountToman,
      status, gatewayCode, gatewayMessage, verifiedAt, createdAt, updatedAt
    ) VALUES (?, ?, ?, 'zarinpal', ?, ?, NULL, NULL, ?, 'processing', ?, ?, NULL, ?, ?)`
  ).run(
    paymentId,
    order.id,
    auth.user.id,
    initResult.mode,
    initResult.authority,
    order.totalToman,
    initResult.gatewayCode ?? 100,
    initResult.message,
    now,
    now
  );
  db.prepare("UPDATE orders SET paymentStatus = 'processing', updatedAt = ? WHERE id = ?").run(
    now,
    order.id
  );
  db.prepare(
    `INSERT INTO payment_events (id, paymentId, orderId, eventType, payloadJson, createdAt)
     VALUES (?, ?, ?, 'INITIATE_SUCCESS', ?, ?)`
  ).run(
    generateId('pev'),
    paymentId,
    order.id,
    JSON.stringify({ mode: initResult.mode, authority: initResult.authority }),
    now
  );

  return NextResponse.json({
    configured: true,
    mode: initResult.mode,
    orderId: order.id,
    orderNumber: order.orderNumber,
    paymentId,
    authority: initResult.authority,
    redirectUrl: initResult.redirectUrl,
  });
}
