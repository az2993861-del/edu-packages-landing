import { NextRequest, NextResponse } from 'next/server';
import { getDb, generateId } from '@/lib/db';
import {
  attachSessionCookie,
  createAuthToken,
  createUserSession,
  hashPassword,
  mapDbUserToPublic,
} from '@/lib/auth';
import { registerSchema } from '@/lib/validation';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      const mobileErr = parsed.error.issues.some((i) => i.message === 'INVALID_MOBILE');
      return NextResponse.json(
        { error: mobileErr ? 'INVALID_MOBILE' : 'INVALID_INPUT' },
        { status: 400 }
      );
    }

    const db = getDb();
    const existing = db
      .prepare('SELECT id FROM users WHERE email = ?')
      .get(parsed.data.email);
    if (existing) {
      return NextResponse.json({ error: 'EMAIL_EXISTS' }, { status: 409 });
    }

    const now = new Date().toISOString();
    const userId = generateId('usr');
    const passwordHash = hashPassword(parsed.data.password);

    db.prepare(
      `INSERT INTO users (
        id, email, passwordHash, fullName, mobile, role, status, emailVerified,
        preferredLanguage, preferredTheme, createdAt, updatedAt
      ) VALUES (?, ?, ?, ?, ?, 'customer', 'active', 0, ?, 'system', ?, ?)`
    ).run(
      userId,
      parsed.data.email,
      passwordHash,
      parsed.data.fullName,
      parsed.data.mobile || null,
      parsed.data.preferredLanguage || 'fa',
      now,
      now
    );

    const row = db
      .prepare('SELECT * FROM users WHERE id = ?')
      .get(userId) as Record<string, unknown>;
    const user = mapDbUserToPublic(row);
    const { rawToken, expiresAt } = createUserSession(userId);
    const verifyToken = createAuthToken(userId, 'email_verify', 60 * 24);

    // Note: In production with SMTP configured, dispatch verification email here.
    const smtpConfigured = Boolean(process.env.SMTP_HOST?.trim());
    const res = NextResponse.json(
      {
        user,
        token: rawToken,
        verificationPreviewToken: smtpConfigured ? undefined : verifyToken,
      },
      { status: 201 }
    );
    return attachSessionCookie(res, rawToken, expiresAt, req);
  } catch (err) {
    console.error('Register error:', err);
    return NextResponse.json({ error: 'SERVER_ERROR' }, { status: 500 });
  }
}
