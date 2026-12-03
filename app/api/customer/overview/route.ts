import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { getCourseLessons, hydrateOrder, mapCourseRow, mapProductRow } from '@/lib/queries';

export async function GET(req: NextRequest) {
  const auth = requireUser(req);
  if (!auth.ok) return auth.response;

  const db = getDb();
  const orderRows = db
    .prepare('SELECT * FROM orders WHERE userId = ? ORDER BY createdAt DESC')
    .all(auth.user.id) as Record<string, unknown>[];
  const orders = orderRows.map(hydrateOrder);

  // Purchased products (from paid orders only)
  const purchasedProductRows = db
    .prepare(
      `SELECT DISTINCT p.*
       FROM order_items oi
       JOIN orders o ON o.id = oi.orderId
       JOIN products p ON p.id = oi.productId
       WHERE o.userId = ? AND o.paymentStatus = 'paid'`
    )
    .all(auth.user.id) as Record<string, unknown>[];
  const purchasedProducts = purchasedProductRows.map(mapProductRow);

  // Enrolled courses + lesson progress
  const enrollmentRows = db
    .prepare(
      `SELECT e.*, c.id as c_id, c.categoryId, c.slug, c.titleFa, c.titleEn, c.shortDescFa, c.shortDescEn,
              c.descriptionFa, c.descriptionEn, c.priceToman, c.isPublished, c.comingSoon,
              c.coverImageUrl, c.level, c.createdAt as c_createdAt, c.updatedAt as c_updatedAt
       FROM enrollments e
       JOIN courses c ON c.id = e.courseId
       WHERE e.userId = ? AND e.status = 'active'
       ORDER BY e.enrolledAt DESC`
    )
    .all(auth.user.id) as Record<string, unknown>[];

  const enrollments = enrollmentRows.map((r) => {
    const course = mapCourseRow({
      id: r.c_id,
      categoryId: r.categoryId,
      slug: r.slug,
      titleFa: r.titleFa,
      titleEn: r.titleEn,
      shortDescFa: r.shortDescFa,
      shortDescEn: r.shortDescEn,
      descriptionFa: r.descriptionFa,
      descriptionEn: r.descriptionEn,
      priceToman: r.priceToman,
      isPublished: r.isPublished,
      comingSoon: r.comingSoon,
      coverImageUrl: r.coverImageUrl,
      level: r.level,
      createdAt: r.c_createdAt,
      updatedAt: r.c_updatedAt,
    });
    course.lessons = getCourseLessons(course.id);

    const progressRows = db
      .prepare(
        'SELECT lessonId FROM lesson_progress WHERE userId = ? AND courseId = ? AND completed = 1'
      )
      .all(auth.user.id, course.id) as { lessonId: string }[];

    return {
      id: String(r.id),
      userId: String(r.userId),
      courseId: course.id,
      orderId: r.orderId ? String(r.orderId) : null,
      status: String(r.status),
      enrolledAt: String(r.enrolledAt),
      course,
      completedLessonIds: progressRows.map((p) => p.lessonId),
    };
  });

  const supportRows = db
    .prepare('SELECT * FROM support_requests WHERE userId = ? ORDER BY createdAt DESC')
    .all(auth.user.id) as Record<string, unknown>[];

  return NextResponse.json({
    orders,
    purchasedProducts,
    enrollments,
    supportRequests: supportRows,
  });
}
