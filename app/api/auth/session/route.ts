import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';
import { getPaymentGateway } from '@/lib/payment/zarinpal';

export async function GET(req: NextRequest) {
  const { user } = getAuthUser(req);
  const db = getDb();
  const adminRow = db
    .prepare("SELECT COUNT(*) as cnt FROM users WHERE role = 'admin'")
    .get() as { cnt: number };
  const gateway = getPaymentGateway('zarinpal').getStatus();

  return NextResponse.json({
    user,
    hasAdmin: adminRow.cnt > 0,
    gateway,
  });
}
