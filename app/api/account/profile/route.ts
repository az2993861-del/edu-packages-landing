import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { hashPassword, mapDbUserToPublic, requireUser, verifyPassword } from '@/lib/auth';
import { changePasswordSchema, profileUpdateSchema } from '@/lib/validation';

export async function PATCH(req: NextRequest) {
  const auth = requireUser(req);
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    const mobileErr = parsed.error.issues.some((i) => i.message === 'INVALID_MOBILE');
    return NextResponse.json(
      { error: mobileErr ? 'INVALID_MOBILE' : 'INVALID_INPUT' },
      { status: 400 }
    );
  }

  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE users SET fullName = ?, mobile = ?, preferredLanguage = ?, preferredTheme = ?, updatedAt = ? WHERE id = ?`
  ).run(
    parsed.data.fullName,
    parsed.data.mobile || null,
    parsed.data.preferredLanguage,
    parsed.data.preferredTheme,
    now,
    auth.user.id
  );

  const row = db
    .prepare('SELECT * FROM users WHERE id = ?')
    .get(auth.user.id) as Record<string, unknown>;
  return NextResponse.json({ user: mapDbUserToPublic(row) });
}

export async function PUT(req: NextRequest) {
  const auth = requireUser(req);
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const parsed = changePasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });
  }

  const db = getDb();
  const row = db
    .prepare('SELECT passwordHash FROM users WHERE id = ?')
    .get(auth.user.id) as { passwordHash: string } | undefined;

  if (!row || !verifyPassword(parsed.data.currentPassword, row.passwordHash)) {
    return NextResponse.json({ error: 'INVALID_CREDENTIALS' }, { status: 401 });
  }

  const now = new Date().toISOString();
  const newHash = hashPassword(parsed.data.newPassword);
  db.prepare('UPDATE users SET passwordHash = ?, updatedAt = ? WHERE id = ?').run(
    newHash,
    now,
    auth.user.id
  );

  return NextResponse.json({ updated: true });
}
