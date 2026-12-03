import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { createAuthToken, hashToken, requireUser } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as { token?: string; requestNew?: boolean };

  // Requesting a new verification token for signed-in user
  if (body.requestNew) {
    const auth = requireUser(req);
    if (!auth.ok) return auth.response;
    if (auth.user.emailVerified) {
      return NextResponse.json({ alreadyVerified: true });
    }
    const token = createAuthToken(auth.user.id, 'email_verify', 60 * 24);
    const smtpConfigured = Boolean(process.env.SMTP_HOST?.trim());
    return NextResponse.json({
      sent: true,
      verificationPreviewToken: smtpConfigured ? undefined : token,
    });
  }

  // Confirming a verification token
  const rawToken = typeof body.token === 'string' ? body.token.trim() : '';
  if (!rawToken) {
    return NextResponse.json({ error: 'TOKEN_INVALID' }, { status: 400 });
  }

  const db = getDb();
  const tokenHash = hashToken(rawToken);
  const row = db
    .prepare(
      `SELECT id, userId, expiresAt, usedAt FROM auth_tokens WHERE tokenHash = ? AND type = 'email_verify'`
    )
    .get(tokenHash) as
    | { id: string; userId: string; expiresAt: string; usedAt: string | null }
    | undefined;

  if (!row || row.usedAt || new Date(row.expiresAt).getTime() < Date.now()) {
    return NextResponse.json({ error: 'TOKEN_INVALID' }, { status: 400 });
  }

  const now = new Date().toISOString();
  db.prepare('UPDATE auth_tokens SET usedAt = ? WHERE id = ?').run(now, row.id);
  db.prepare('UPDATE users SET emailVerified = 1, updatedAt = ? WHERE id = ?').run(
    now,
    row.userId
  );

  return NextResponse.json({ verified: true });
}
