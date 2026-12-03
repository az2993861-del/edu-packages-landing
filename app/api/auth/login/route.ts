import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import {
  attachSessionCookie,
  createUserSession,
  mapDbUserToPublic,
  verifyPassword,
} from '@/lib/auth';
import { loginSchema } from '@/lib/validation';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });
    }

    const db = getDb();
    const row = db
      .prepare('SELECT * FROM users WHERE email = ?')
      .get(parsed.data.email) as (Record<string, unknown> & {
        id: string;
        passwordHash: string;
        status: string;
      }) | undefined;

    if (!row || !verifyPassword(parsed.data.password, row.passwordHash)) {
      return NextResponse.json({ error: 'INVALID_CREDENTIALS' }, { status: 401 });
    }

    if (row.status !== 'active') {
      return NextResponse.json({ error: 'ACCOUNT_SUSPENDED' }, { status: 403 });
    }

    const user = mapDbUserToPublic(row);
    const { rawToken, expiresAt } = createUserSession(user.id);
    const res = NextResponse.json({ user, token: rawToken });
    return attachSessionCookie(res, rawToken, expiresAt, req);
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'SERVER_ERROR' }, { status: 500 });
  }
}
