import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const auth = requireAdmin(req);
  if (!auth.ok) return auth.response;

  const fromDate = req.nextUrl.searchParams.get('from');
  const toDate = req.nextUrl.searchParams.get('to');

  const db = getDb();

  const totalUsersRow = db.prepare('SELECT COUNT(*) as cnt FROM users').get() as { cnt: number };
  const totalOrdersRow = db.prepare('SELECT COUNT(*) as cnt FROM orders').get() as { cnt: number };
  const paidOrdersRow = db
    .prepare(
      "SELECT COUNT(*) as cnt, COALESCE(SUM(totalToman), 0) as rev FROM orders WHERE paymentStatus = 'paid'"
    )
    .get() as { cnt: number; rev: number };
  const pendingOrdersRow = db
    .prepare(
      "SELECT COUNT(*) as cnt FROM orders WHERE paymentStatus IN ('pending', 'processing')"
    )
    .get() as { cnt: number };

  // Date-filtered orders analytics
  const whereClauses: string[] = [];
  const params: (string | number)[] = [];
  if (fromDate) {
    whereClauses.push('createdAt >= ?');
    params.push(fromDate);
  }
  if (toDate) {
    whereClauses.push('createdAt <= ?');
    params.push(`${toDate}T23:59:59.999Z`);
  }
  const whereSql = whereClauses.length ? `WHERE ${whereClauses.join(' AND ')}` : '';

  const salesByDate = db
    .prepare(
      `SELECT substr(createdAt, 1, 10) as date,
              COUNT(*) as ordersCount,
              COALESCE(SUM(CASE WHEN paymentStatus = 'paid' THEN totalToman ELSE 0 END), 0) as revenueToman,
              COALESCE(SUM(CASE WHEN paymentStatus = 'paid' THEN 1 ELSE 0 END), 0) as paidCount
       FROM orders
       ${whereSql}
       GROUP BY substr(createdAt, 1, 10)
       ORDER BY date ASC`
    )
    .all(...params) as {
      date: string;
      ordersCount: number;
      revenueToman: number;
      paidCount: number;
    }[];

  const paymentStats = db
    .prepare(
      `SELECT paymentStatus as status, COUNT(*) as count, COALESCE(SUM(totalToman), 0) as totalToman
       FROM orders
       ${whereSql}
       GROUP BY paymentStatus`
    )
    .all(...params) as { status: string; count: number; totalToman: number }[];

  const popularProducts = db
    .prepare(
      `SELECT oi.titleSnapshotFa as titleFa, oi.titleSnapshotEn as titleEn,
              SUM(oi.quantity) as totalQty, SUM(oi.lineTotalToman) as totalToman
       FROM order_items oi
       JOIN orders o ON o.id = oi.orderId
       WHERE o.paymentStatus = 'paid'
       GROUP BY oi.productId, oi.titleSnapshotFa, oi.titleSnapshotEn
       ORDER BY totalQty DESC
       LIMIT 10`
    )
    .all() as { titleFa: string; titleEn: string; totalQty: number; totalToman: number }[];

  const newUsersByDate = db
    .prepare(
      `SELECT substr(createdAt, 1, 10) as date, COUNT(*) as count
       FROM users
       GROUP BY substr(createdAt, 1, 10)
       ORDER BY date ASC
       LIMIT 30`
    )
    .all() as { date: string; count: number }[];

  const recentLogs = db
    .prepare(
      `SELECT l.*, u.email as adminEmail
       FROM admin_activity_logs l
       LEFT JOIN users u ON u.id = l.adminUserId
       ORDER BY l.createdAt DESC
       LIMIT 30`
    )
    .all();

  const supportRequests = db
    .prepare(
      `SELECT s.*, u.email as userEmail, u.fullName as userName
       FROM support_requests s
       LEFT JOIN users u ON u.id = s.userId
       ORDER BY s.createdAt DESC`
    )
    .all();

  return NextResponse.json({
    metrics: {
      totalUsers: totalUsersRow.cnt,
      totalOrders: totalOrdersRow.cnt,
      totalRevenueToman: paidOrdersRow.rev,
      paidOrders: paidOrdersRow.cnt,
      pendingOrders: pendingOrdersRow.cnt,
    },
    salesByDate,
    paymentStats,
    popularProducts,
    newUsersByDate,
    recentLogs,
    supportRequests,
  });
}
