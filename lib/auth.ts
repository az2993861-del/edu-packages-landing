import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getDb, generateId } from '@/lib/db';
import type { PublicUser, Language, ThemeMode, UserRole, UserStatus } from '@/lib/types';

declare global {
  var __talayabanEphemeralSecret: string | undefined;
}

const SESSION_COOKIE_NAME = 'talayaban_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function getSessionSecret(): string {
  const envSecret = process.env.AUTH_SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) return envSecret;
  if (!globalThis.__talayabanEphemeralSecret) {
    globalThis.__talayabanEphemeralSecret = crypto.randomBytes(32).toString('hex');
  }
  return globalThis.__talayabanEphemeralSecret;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function hashToken(rawToken: string): string {
  return crypto
    .createHmac('sha256', getSessionSecret())
    .update(rawToken)
    .digest('hex');
}

export function mapDbUserToPublic(row: Record<string, unknown>): PublicUser {
  return {
    id: String(row.id),
    email: String(row.email),
    fullName: String(row.fullName),
    mobile: row.mobile ? String(row.mobile) : null,
    role: row.role as UserRole,
    status: row.status as UserStatus,
    emailVerified: Boolean(row.emailVerified),
    preferredLanguage: (row.preferredLanguage as Language) || 'fa',
    preferredTheme: (row.preferredTheme as ThemeMode) || 'system',
    createdAt: String(row.createdAt),
  };
}

export function createUserSession(userId: string): {
  rawToken: string;
  expiresAt: string;
} {
  const db = getDb();
  const rawToken = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashToken(rawToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS).toISOString();

  // Prune expired sessions for this user
  db.prepare('DELETE FROM sessions WHERE userId = ? AND expiresAt < ?').run(
    userId,
    now.toISOString()
  );

  db.prepare(
    'INSERT INTO sessions (id, userId, tokenHash, expiresAt, createdAt) VALUES (?, ?, ?, ?, ?)'
  ).run(generateId('ses'), userId, tokenHash, expiresAt, now.toISOString());

  return { rawToken, expiresAt };
}

export function attachSessionCookie(
  res: NextResponse,
  rawToken: string,
  expiresAt: string,
  req: NextRequest
): NextResponse {
  const isHttps =
    req.headers.get('x-forwarded-proto') === 'https' ||
    req.url.startsWith('https://');
  const cookieParts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(rawToken)}`,
    'Path=/',
    'HttpOnly',
    `Expires=${new Date(expiresAt).toUTCString()}`,
    isHttps ? 'SameSite=None; Secure; Partitioned' : 'SameSite=Lax',
  ];
  res.headers.append('Set-Cookie', cookieParts.join('; '));
  return res;
}

export function clearSessionCookie(res: NextResponse, req: NextRequest): NextResponse {
  const isHttps =
    req.headers.get('x-forwarded-proto') === 'https' ||
    req.url.startsWith('https://');
  const cookieParts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'Max-Age=0',
    isHttps ? 'SameSite=None; Secure; Partitioned' : 'SameSite=Lax',
  ];
  res.headers.append('Set-Cookie', cookieParts.join('; '));
  return res;
}

export function verifyCsrfForCookieMutation(req: NextRequest): boolean {
  // Bearer token auth is immune to CSRF
  const authHeader = req.headers.get('authorization');
  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    return true;
  }
  const hasCustomHeader = req.headers.get('x-requested-with') === 'XMLHttpRequest';
  const origin = req.headers.get('origin');
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) return true;
    } catch {
      return false;
    }
  }
  return hasCustomHeader;
}

export function getAuthUser(req: NextRequest): {
  user: PublicUser | null;
  tokenHash: string | null;
} {
  const authHeader = req.headers.get('authorization');
  let rawToken: string | null = null;
  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    rawToken = authHeader.slice(7).trim();
  } else {
    const cookieVal = req.cookies.get(SESSION_COOKIE_NAME)?.value;
    if (cookieVal) {
      rawToken = decodeURIComponent(cookieVal);
    }
  }

  if (!rawToken) return { user: null, tokenHash: null };

  const tokenHash = hashToken(rawToken);
  const db = getDb();
  const row = db
    .prepare(
      `SELECT u.*, s.expiresAt as sessionExpiresAt
       FROM sessions s
       JOIN users u ON u.id = s.userId
       WHERE s.tokenHash = ?`
    )
    .get(tokenHash) as (Record<string, unknown> & { sessionExpiresAt: string }) | undefined;

  if (!row) return { user: null, tokenHash: null };

  if (new Date(row.sessionExpiresAt).getTime() < Date.now()) {
    db.prepare('DELETE FROM sessions WHERE tokenHash = ?').run(tokenHash);
    return { user: null, tokenHash: null };
  }

  if (row.status !== 'active') {
    return { user: null, tokenHash: null };
  }

  return { user: mapDbUserToPublic(row), tokenHash };
}

export function requireUser(req: NextRequest):
  | { ok: true; user: PublicUser; tokenHash: string }
  | { ok: false; response: NextResponse } {
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    if (!verifyCsrfForCookieMutation(req)) {
      return {
        ok: false,
        response: NextResponse.json({ error: 'CSRF_CHECK_FAILED' }, { status: 403 }),
      };
    }
  }
  const { user, tokenHash } = getAuthUser(req);
  if (!user || !tokenHash) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 }),
    };
  }
  return { ok: true, user, tokenHash };
}

export function requireAdmin(req: NextRequest):
  | { ok: true; user: PublicUser; tokenHash: string }
  | { ok: false; response: NextResponse } {
  const authResult = requireUser(req);
  if (!authResult.ok) return authResult;
  if (authResult.user.role !== 'admin') {
    return {
      ok: false,
      response: NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 }),
    };
  }
  return authResult;
}

export function createAuthToken(
  userId: string,
  type: 'email_verify' | 'password_reset',
  ttlMinutes = 60
): string {
  const db = getDb();
  const rawToken = crypto.randomBytes(24).toString('hex');
  const tokenHash = hashToken(rawToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + ttlMinutes * 60 * 1000).toISOString();

  db.prepare(
    'INSERT INTO auth_tokens (id, userId, type, tokenHash, expiresAt, usedAt, createdAt) VALUES (?, ?, ?, ?, ?, NULL, ?)'
  ).run(generateId('tok'), userId, type, tokenHash, expiresAt, now.toISOString());

  return rawToken;
}

export function logAdminActivity(
  adminUserId: string,
  action: string,
  targetType: string,
  targetId: string,
  details: Record<string, unknown>
): void {
  const db = getDb();
  db.prepare(
    `INSERT INTO admin_activity_logs (id, adminUserId, action, targetType, targetId, detailsJson, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    generateId('log'),
    adminUserId,
    action,
    targetType,
    targetId,
    JSON.stringify(details),
    new Date().toISOString()
  );
}
