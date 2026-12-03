import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { clearSessionCookie, getAuthUser, verifyCsrfForCookieMutation } from '@/lib/auth';

export async function POST(req: NextRequest) {
  if (!verifyCsrfForCookieMutation(req)) {
    return NextResponse.json({ error: 'CSRF_CHECK_FAILED' }, { status: 403 });
  }
  const { tokenHash } = getAuthUser(req);
  if (tokenHash) {
    const db = getDb();
    db.prepare('DELETE FROM sessions WHERE tokenHash = ?').run(tokenHash);
  }
  const res = NextResponse.json({ ok: true });
  return clearSessionCookie(res, req);
}
