import { NextRequest, NextResponse } from 'next/server';
import { withTransaction, generateId } from '@/lib/db';
import {
  attachSessionCookie,
  createUserSession,
  hashPassword,
  logAdminActivity,
  mapDbUserToPublic,
} from '@/lib/auth';
import { adminBootstrapSchema } from '@/lib/validation';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = adminBootstrapSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });
    }

    const envPass = process.env.ADMIN_PASSCODE?.trim();
    if (envPass && parsed.data.password !== envPass) {
      return NextResponse.json({ error: 'ADMIN_PASSCODE_MISMATCH' }, { status: 403 });
    }

    const createdUser = withTransaction((db) => {
      const adminRow = db
        .prepare("SELECT COUNT(*) as cnt FROM users WHERE role = 'admin'")
        .get() as { cnt: number };

      if (adminRow.cnt > 0) {
        return { conflict: true as const };
      }

      const now = new Date().toISOString();
      const existingByEmail = db
        .prepare('SELECT id FROM users WHERE email = ?')
        .get(parsed.data.email) as { id: string } | undefined;

      let adminId: string;
      const passwordHash = hashPassword(parsed.data.password);

      if (existingByEmail) {
        adminId = existingByEmail.id;
        db.prepare(
          `UPDATE users SET role = 'admin', status = 'active', emailVerified = 1, fullName = ?, passwordHash = ?, updatedAt = ? WHERE id = ?`
        ).run(parsed.data.fullName, passwordHash, now, adminId);
      } else {
        adminId = generateId('usr');
        db.prepare(
          `INSERT INTO users (
            id, email, passwordHash, fullName, mobile, role, status, emailVerified,
            preferredLanguage, preferredTheme, createdAt, updatedAt
          ) VALUES (?, ?, ?, ?, NULL, 'admin', 'active', 1, 'fa', 'system', ?, ?)`
        ).run(adminId, parsed.data.email, passwordHash, parsed.data.fullName, now, now);
      }

      const row = db
        .prepare('SELECT * FROM users WHERE id = ?')
        .get(adminId) as Record<string, unknown>;
      return { conflict: false as const, user: mapDbUserToPublic(row) };
    });

    if (createdUser.conflict) {
      return NextResponse.json({ error: 'ADMIN_ALREADY_INITIALIZED' }, { status: 409 });
    }

    logAdminActivity(createdUser.user.id, 'ADMIN_BOOTSTRAP', 'user', createdUser.user.id, {
      email: createdUser.user.email,
    });

    const { rawToken, expiresAt } = createUserSession(createdUser.user.id);
    const res = NextResponse.json({ user: createdUser.user, token: rawToken }, { status: 201 });
    return attachSessionCookie(res, rawToken, expiresAt, req);
  } catch (err) {
    console.error('Admin bootstrap error:', err);
    return NextResponse.json({ error: 'SERVER_ERROR' }, { status: 500 });
  }
}
