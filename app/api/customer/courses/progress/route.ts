import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb, generateId } from '@/lib/db';
import { requireUser } from '@/lib/auth';

const progressSchema = z.object({
  courseId: z.string().trim().min(1).max(80),
  lessonId: z.string().trim().min(1).max(80),
  completed: z.boolean(),
});

export async function POST(req: NextRequest) {
  const auth = requireUser(req);
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const parsed = progressSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });
  }

  const db = getDb();
  const enrollment = db
    .prepare(
      "SELECT id FROM enrollments WHERE userId = ? AND courseId = ? AND status = 'active'"
    )
    .get(auth.user.id, parsed.data.courseId);

  if (!enrollment) {
    return NextResponse.json({ error: 'NOT_ENROLLED' }, { status: 403 });
  }

  const lesson = db
    .prepare('SELECT id FROM lessons WHERE id = ? AND courseId = ?')
    .get(parsed.data.lessonId, parsed.data.courseId);
  if (!lesson) {
    return NextResponse.json({ error: 'LESSON_NOT_FOUND' }, { status: 404 });
  }

  const now = new Date().toISOString();
  if (parsed.data.completed) {
    db.prepare(
      `INSERT INTO lesson_progress (id, userId, courseId, lessonId, completed, completedAt)
       VALUES (?, ?, ?, ?, 1, ?)
       ON CONFLICT(userId, lessonId) DO UPDATE SET completed = 1, completedAt = excluded.completedAt`
    ).run(generateId('lpr'), auth.user.id, parsed.data.courseId, parsed.data.lessonId, now);
  } else {
    db.prepare('DELETE FROM lesson_progress WHERE userId = ? AND lessonId = ?').run(
      auth.user.id,
      parsed.data.lessonId
    );
  }

  return NextResponse.json({ ok: true });
}
