import { Enums, prisma } from '../../config/db.js';
import { TIME } from '../../constants/index.js';
import { buildBreakdown } from './report-breakdown.service.js';
import { invoiceScope, loadFinanceEvents } from './report-finance.service.js';
import {
  assertReportRange,
  periodKey,
  periodKeys,
  previousRange,
  reportRange,
} from './report-periods.js';

const PERCENT = 100;
const sum = (rows, key) => rows.reduce((total, row) => total + row[key], 0);

function summarize(events, query) {
  const buckets = new Map(
    periodKeys(query).map((date) => [
      date,
      { date, revenue: 0, refunded: 0, net: 0, paidCount: 0, refundCount: 0 },
    ]),
  );
  for (const event of events) {
    const row = buckets.get(periodKey(event.date, query.groupBy));
    row.revenue += event.revenue;
    row.refunded += event.refunded;
    row.net = row.revenue - row.refunded;
    if (event.isRefund) row.refundCount += 1;
    else row.paidCount += 1;
  }
  const rows = [...buckets.values()];
  return {
    rows,
    revenue: sum(rows, 'revenue'),
    refunded: sum(rows, 'refunded'),
    net: sum(rows, 'net'),
    paidCount: sum(rows, 'paidCount'),
    refundCount: sum(rows, 'refundCount'),
  };
}

function compareRevenue(current, previous) {
  const percent = (key) =>
    previous[key] === 0
      ? null
      : ((current[key] - previous[key]) / Math.abs(previous[key])) * PERCENT;
  return {
    previous: { revenue: previous.revenue, refunded: previous.refunded, net: previous.net },
    percent: { revenue: percent('revenue'), refunded: percent('refunded'), net: percent('net') },
    rows: previous.rows,
  };
}

async function loadActivity(db, query) {
  const range = reportRange(query);
  const bookedScope = {
    status: Enums.EnrollmentStatus.BOOKED,
    ...(query.classId && { classId: query.classId }),
    ...(query.memberId && { memberId: query.memberId }),
  };
  const [payment, sessions, enrollments] = await Promise.all([
    db.payment.aggregate({
      where: {
        paidAt: range,
        invoice: invoiceScope(query),
        provider: { not: Enums.PaymentProvider.CREDIT },
      },
      _count: true,
      _sum: { receivedAmount: true },
    }),
    db.classSession.findMany({
      where: {
        startAt: range,
        ...(query.classId && { classId: query.classId }),
        ...(query.memberId && { gymClass: { enrollments: { some: bookedScope } } }),
      },
      select: { classId: true, status: true },
    }),
    db.classEnrollment.count({
      where: { ...bookedScope, gymClass: { sessions: { some: { startAt: range } } } },
    }),
  ]);
  return {
    payment: { count: payment._count, receivedAmount: payment._sum.receivedAmount ?? 0 },
    classes: {
      total: new Set(sessions.map((row) => row.classId)).size,
      sessions: sessions.length,
      cancelledSessions: sessions.filter((row) => row.status === Enums.SessionStatus.CANCELLED)
        .length,
      enrollments,
    },
  };
}

/** Dashboard và tệp xuất cùng đọc một snapshot thu/hoàn, kỳ so sánh và hoạt động lớp. */
export const dashboard = async (query) => {
  await assertReportRange(query);
  return prisma.$transaction(
    async (db) => {
      const prior = query.compare ? previousRange(query) : null;
      const [events, priorEvents, activity] = await Promise.all([
        loadFinanceEvents(db, query),
        prior ? loadFinanceEvents(db, prior) : [],
        loadActivity(db, query),
      ]);
      const revenue = summarize(events, query);
      return {
        filters: {
          from: query.from,
          to: query.to,
          groupBy: query.groupBy ?? 'day',
          compare: query.compare ?? null,
          planId: query.planId ?? null,
          classId: query.classId ?? null,
          memberId: query.memberId ?? null,
        },
        timeZone: TIME.VIETNAM_ZONE,
        ...revenue,
        comparison: prior ? compareRevenue(revenue, summarize(priorEvents, prior)) : null,
        breakdown: buildBreakdown(events),
        ...activity,
      };
    },
    { isolationLevel: Enums.TransactionIsolationLevel.RepeatableRead },
  );
};
