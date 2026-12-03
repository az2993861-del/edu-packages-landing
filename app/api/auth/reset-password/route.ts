import { NextRequest, NextResponse } from 'next/server';
import { getDb, withTransaction } from '@/lib/db';
import { createAuthToken, hashPassword, hashToken } from '@/lib/auth';
import { passwordResetConfirmSchema, passwordResetRequestSchema } from '@/lib/validation';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = passwordResetRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });
  }

  const db = getDb();
  const user = db
    .prepare('SELECT id, status FROM users WHERE email = ?')
    .get(parsed.data.email) as { id: string; status: string } | undefined;

  if (!user || user.status !== 'active') {
    // Return uniform response to prevent account enumeration
    return NextResponse.json({ requested: true });
  }

  const resetToken = createAuthToken(user.id, 'password_reset', 30);
  const smtpConfigured = Boolean(process.env.SMTP_HOST?.trim());
  return NextResponse.json({
    requested: true,
    resetPreviewToken: smtpConfigured ? undefined : resetToken,
  });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = passwordResetConfirmSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });
  }

  const tokenHash = hashToken(parsed.data.token);
  const result = withTransaction((db) => {
    const row = db
      .prepare(
        `SELECT id, userId, expiresAt, usedAt FROM auth_tokens WHERE tokenHash = ? AND type = 'password_reset'`
      )
      .get(tokenHash) as
      | { id: string; userId: string; expiresAt: string; usedAt: string | null }
      | undefined;

    if (!row || row.usedAt || new Date(row.expiresAt).getTime() < Date.now()) {
      return false;
    }

    const now = new Date().toISOString();
    const newHash = hashPassword(parsed.data.newPassword);
    db.prepare('UPDATE auth_tokens SET usedAt = ? WHERE id = ?').run(now, row.id);
    db.prepare('UPDATE users SET passwordHash = ?, updatedAt = ? WHERE id = ?').run(
      newHash,
      now,
      row.userId
    );
    // Invalidate all existing sessions on password reset
    db.prepare('DELETE FROM sessions WHERE userId = ?').run(row.userId);
    return true;
  });

  if (!result) {
    return NextResponse.json({ error: 'TOKEN_INVALID' }, { status: 400 });
  }

  return NextResponse.json({ reset: true });
}
