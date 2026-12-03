import { NextRequest, NextResponse } from 'next/server';
import { getDb, generateId } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { supportCreateSchema } from '@/lib/validation';

export async function POST(req: NextRequest) {
  const auth = requireUser(req);
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const parsed = supportCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });
  }

  const db = getDb();
  const id = generateId('sup');
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO support_requests (id, userId, subject, message, status, adminReply, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, 'open', NULL, ?, ?)`
  ).run(id, auth.user.id, parsed.data.subject, parsed.data.message, now, now);

  const row = db.prepare('SELECT * FROM support_requests WHERE id = ?').get(id);
  return NextResponse.json({ supportRequest: row }, { status: 201 });
}
