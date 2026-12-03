import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/lib/db';
import { logAdminActivity, mapDbUserToPublic, requireAdmin } from '@/lib/auth';

const userUpdateSchema = z.object({
  userId: z.string().trim().min(1).max(80),
  status: z.enum(['active', 'suspended']),
});

export async function GET(req: NextRequest) {
  const auth = requireAdmin(req);
  if (!auth.ok) return auth.response;

  const q = req.nextUrl.searchParams.get('q')?.trim() || '';
  const db = getDb();

  const where = q ? 'WHERE u.email LIKE ? OR u.fullName LIKE ? OR u.mobile LIKE ?' : '';
  const params = q ? [`%${q}%`, `%${q}%`, `%${q}%`] : [];

  const rows = db
    .prepare(
      `SELECT u.id, u.email, u.fullName, u.mobile, u.role, u.status, u.emailVerified,
              u.preferredLanguage, u.preferredTheme, u.createdAt,
              COUNT(o.id) as ordersCount,
              COALESCE(SUM(CASE WHEN o.paymentStatus = 'paid' THEN o.totalToman ELSE 0 END), 0) as totalSpentToman
       FROM users u
       LEFT JOIN orders o ON o.userId = u.id
       ${where}
       GROUP BY u.id
       ORDER BY u.createdAt DESC
       LIMIT 200`
    )
    .all(...params) as (Record<string, unknown> & {
      ordersCount: number;
      totalSpentToman: number;
    })[];

  const users = rows.map((r) => ({
    ...mapDbUserToPublic(r),
    ordersCount: Number(r.ordersCount || 0),
    totalSpentToman: Number(r.totalSpentToman || 0),
  }));

  return NextResponse.json({ users });
}

export async function PATCH(req: NextRequest) {
  const auth = requireAdmin(req);
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const parsed = userUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });
  }

  if (parsed.data.userId === auth.user.id) {
    return NextResponse.json({ error: 'CANNOT_MODIFY_SELF_STATUS' }, { status: 400 });
  }

  const db = getDb();
  const target = db
    .prepare('SELECT id, role FROM users WHERE id = ?')
    .get(parsed.data.userId) as { id: string; role: string } | undefined;
  if (!target) {
    return NextResponse.json({ error: 'USER_NOT_FOUND' }, { status: 404 });
  }

  const now = new Date().toISOString();
  db.prepare('UPDATE users SET status = ?, updatedAt = ? WHERE id = ?').run(
    parsed.data.status,
    now,
    parsed.data.userId
  );

  if (parsed.data.status === 'suspended') {
    db.prepare('DELETE FROM sessions WHERE userId = ?').run(parsed.data.userId);
  }

  logAdminActivity(auth.user.id, 'USER_STATUS_UPDATED', 'user', parsed.data.userId, {
    status: parsed.data.status,
  });

  return NextResponse.json({ ok: true });
}
