import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb, generateId } from '@/lib/db';
import { logAdminActivity, requireAdmin } from '@/lib/auth';
import { getCourseCategories, getCourseLessons, mapCourseRow } from '@/lib/queries';
import { courseUpsertSchema, lessonUpsertSchema } from '@/lib/validation';

const enrollmentAssignSchema = z.object({
  userId: z.string().trim().min(1).max(80),
  courseId: z.string().trim().min(1).max(80),
});

export async function GET(req: NextRequest) {
  const auth = requireAdmin(req);
  if (!auth.ok) return auth.response;

  const db = getDb();
  const courseRows = db
    .prepare('SELECT * FROM courses ORDER BY createdAt DESC')
    .all() as Record<string, unknown>[];
  const courses = courseRows.map((r) => {
    const c = mapCourseRow(r);
    c.lessons = getCourseLessons(c.id);
    return c;
  });

  const enrollments = db
    .prepare(
      `SELECT e.*, u.email as userEmail, u.fullName as userName, c.titleFa as courseTitleFa, c.titleEn as courseTitleEn
       FROM enrollments e
       JOIN users u ON u.id = e.userId
       JOIN courses c ON c.id = e.courseId
       ORDER BY e.enrolledAt DESC`
    )
    .all();

  return NextResponse.json({
    courses,
    categories: getCourseCategories(),
    enrollments,
  });
}

export async function POST(req: NextRequest) {
  const auth = requireAdmin(req);
  if (!auth.ok) return auth.response;

  const kind = req.nextUrl.searchParams.get('kind') || 'course';
  const body = await req.json().catch(() => null);
  const db = getDb();
  const now = new Date().toISOString();

  if (kind === 'lesson') {
    const parsed = lessonUpsertSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });
    }
    const id = generateId('les');
    db.prepare(
      `INSERT INTO lessons (
        id, courseId, titleFa, titleEn, descriptionFa, descriptionEn,
        videoUrl, attachmentUrl, attachmentLabel, durationMinutes, sortOrder, isFreePreview, createdAt, updatedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      parsed.data.courseId,
      parsed.data.titleFa,
      parsed.data.titleEn,
      parsed.data.descriptionFa,
      parsed.data.descriptionEn,
      parsed.data.videoUrl,
      parsed.data.attachmentUrl || null,
      parsed.data.attachmentLabel || null,
      parsed.data.durationMinutes,
      parsed.data.sortOrder,
      parsed.data.isFreePreview ? 1 : 0,
      now,
      now
    );
    logAdminActivity(auth.user.id, 'LESSON_CREATED', 'lesson', id, {
      courseId: parsed.data.courseId,
    });
    return NextResponse.json({ id }, { status: 201 });
  }

  if (kind === 'enroll') {
    const parsed = enrollmentAssignSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });
    }
    const id = generateId('enr');
    db.prepare(
      `INSERT INTO enrollments (id, userId, courseId, orderId, status, enrolledAt)
       VALUES (?, ?, ?, NULL, 'active', ?)
       ON CONFLICT(userId, courseId) DO UPDATE SET status = 'active'`
    ).run(id, parsed.data.userId, parsed.data.courseId, now);
    logAdminActivity(auth.user.id, 'COURSE_ENROLLMENT_GRANTED', 'enrollment', id, parsed.data);
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  const parsed = courseUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });
  }

  const id = generateId('crs');
  db.prepare(
    `INSERT INTO courses (
      id, categoryId, slug, titleFa, titleEn, shortDescFa, shortDescEn,
      descriptionFa, descriptionEn, priceToman, isPublished, comingSoon,
      coverImageUrl, level, createdAt, updatedAt
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    parsed.data.categoryId || null,
    parsed.data.slug,
    parsed.data.titleFa,
    parsed.data.titleEn,
    parsed.data.shortDescFa,
    parsed.data.shortDescEn,
    parsed.data.descriptionFa,
    parsed.data.descriptionEn,
    parsed.data.priceToman,
    parsed.data.isPublished ? 1 : 0,
    parsed.data.comingSoon ? 1 : 0,
    parsed.data.coverImageUrl || '/images/course_foundation.jpg',
    parsed.data.level,
    now,
    now
  );

  logAdminActivity(auth.user.id, 'COURSE_CREATED', 'course', id, { slug: parsed.data.slug });
  const row = db.prepare('SELECT * FROM courses WHERE id = ?').get(id) as Record<string, unknown>;
  return NextResponse.json({ course: mapCourseRow(row) }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const auth = requireAdmin(req);
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const parsed = courseUpsertSchema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });
  }

  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE courses SET
      categoryId = ?, slug = ?, titleFa = ?, titleEn = ?, shortDescFa = ?, shortDescEn = ?,
      descriptionFa = ?, descriptionEn = ?, priceToman = ?, isPublished = ?, comingSoon = ?,
      coverImageUrl = ?, level = ?, updatedAt = ?
     WHERE id = ?`
  ).run(
    parsed.data.categoryId || null,
    parsed.data.slug,
    parsed.data.titleFa,
    parsed.data.titleEn,
    parsed.data.shortDescFa,
    parsed.data.shortDescEn,
    parsed.data.descriptionFa,
    parsed.data.descriptionEn,
    parsed.data.priceToman,
    parsed.data.isPublished ? 1 : 0,
    parsed.data.comingSoon ? 1 : 0,
    parsed.data.coverImageUrl || '/images/course_foundation.jpg',
    parsed.data.level,
    now,
    parsed.data.id
  );

  logAdminActivity(auth.user.id, 'COURSE_UPDATED', 'course', parsed.data.id, {
    isPublished: parsed.data.isPublished,
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const auth = requireAdmin(req);
  if (!auth.ok) return auth.response;

  const kind = req.nextUrl.searchParams.get('kind') || 'course';
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });

  const db = getDb();
  if (kind === 'lesson') {
    db.prepare('DELETE FROM lessons WHERE id = ?').run(id);
    logAdminActivity(auth.user.id, 'LESSON_DELETED', 'lesson', id, {});
    return NextResponse.json({ deleted: true });
  }

  db.prepare('DELETE FROM courses WHERE id = ?').run(id);
  logAdminActivity(auth.user.id, 'COURSE_DELETED', 'course', id, {});
  return NextResponse.json({ deleted: true });
}
