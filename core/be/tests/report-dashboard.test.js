import { PERMISSIONS as P } from '@scms/shared';
import supertest from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../src/app.js';
import { signAccessToken } from '../src/common/utils/jwt.js';
import { prisma } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { invalidateRoleCache } from '../src/modules/permission/permission.service.js';
import { periodKey, previousRange } from '../src/modules/report/report-periods.js';

vi.mock('../src/config/db.js', async (importOriginal) => ({
  ...(await importOriginal()),
  prisma: {
    $transaction: vi.fn(),
    user: { findUnique: vi.fn() },
    rolePermission: { findMany: vi.fn() },
    systemSetting: { findUnique: vi.fn() },
    invoice: { findMany: vi.fn(async () => []) },
    refund: { findMany: vi.fn(async () => []) },
    payment: { aggregate: vi.fn(async () => ({ _count: 0, _sum: { receivedAmount: null } })) },
    classSession: { findMany: vi.fn(async () => []) },
    classEnrollment: { count: vi.fn(async () => 0) },
  },
}));

const manager = { id: 2, roleId: 1, status: 'ACTIVE', tokenVersion: 0 };
const courseClass = { id: 3, name: 'Yoga cơ bản', subject: { id: 4, name: 'Yoga' } };
const filters = { from: '2026-12-07', to: '2026-12-09', classId: courseClass.id };
const currentStart = new Date('2026-12-06T17:00:00Z');
const previousStart = new Date('2026-12-03T17:00:00Z');
const currentEnd = new Date('2026-12-09T17:00:00Z');

const makeInvoice = (data) => ({
  kind: 'COURSE',
  channel: 'ONLINE',
  classId: courseClass.id,
  courseClass,
  ...data,
});
const current = makeInvoice({
  amount: 1000,
  paidAt: currentStart,
  payments: [{ receivedAmount: 200 }],
});
const earlier = { id: 5, amount: 400, completedAt: new Date('2026-12-05T00:00:00Z') };
const later = { id: 6, amount: 200, completedAt: new Date('2026-12-08T17:30:00Z') };
const prior = makeInvoice({
  amount: 500,
  paidAt: previousStart,
  payments: [],
  refunds: [earlier, later],
});

const report = (path, query = filters) =>
  supertest(app)
    .get(`${env.API_PREFIX}/reports/${path}`)
    .set('Authorization', `Bearer ${signAccessToken({ sub: manager.id })}`)
    .query(query);

const withFinancialEvents = () => {
  prisma.invoice.findMany.mockImplementation(async ({ where }) =>
    where.paidAt.gte.getTime() === currentStart.getTime() ? [current] : [prior],
  );
  prisma.refund.findMany.mockImplementation(async ({ where }) => {
    const refund = where.completedAt.gte.getTime() === currentStart.getTime() ? later : earlier;
    return [{ ...refund, invoice: prior }];
  });
};

beforeEach(() => {
  vi.resetAllMocks();
  invalidateRoleCache();
  prisma.user.findUnique.mockResolvedValue(manager);
  prisma.rolePermission.findMany.mockResolvedValue([{ permission: { code: P.REPORT_VIEW } }]);
  prisma.$transaction.mockImplementation((work) => work(prisma));
});

describe('S2-07: báo cáo theo kỳ', () => {
  it('uses Vietnam dates, omits credit and caps refunds at previously collected cash', async () => {
    withFinancialEvents();
    prisma.classSession.findMany.mockResolvedValue([
      { classId: courseClass.id, status: 'SCHEDULED' },
      { classId: courseClass.id, status: 'CANCELLED' },
    ]);
    prisma.payment.aggregate.mockResolvedValue({ _count: 1, _sum: { receivedAmount: 800 } });

    const response = await report('dashboard', { ...filters, compare: 'previous' });

    expect(response.status).toBe(200);
    const data = response.body.data;
    expect(data).toMatchObject({
      timeZone: 'Asia/Ho_Chi_Minh',
      revenue: 800,
      refunded: 100,
      net: 700,
      paidCount: 1,
      refundCount: 1,
      comparison: { previous: { revenue: 500, refunded: 400, net: 100 }, percent: { net: 600 } },
      classes: { total: 1, sessions: 2, cancelledSessions: 1, enrollments: 0 },
      payment: { count: 1, receivedAmount: 800 },
    });
    expect(data.rows).toMatchObject([
      { date: '2026-12-07', revenue: 800, refunded: 0 },
      { date: '2026-12-08', revenue: 0, refunded: 0 },
      { date: '2026-12-09', revenue: 0, refunded: 100 },
    ]);
    for (const rows of Object.values(data.breakdown)) {
      expect(rows.reduce((total, row) => total + row.net, 0)).toBe(data.net);
    }
    expect(prisma.invoice.findMany.mock.calls[0][0].where).toEqual({
      classId: courseClass.id,
      status: { in: ['PAID', 'REFUNDED'] },
      paidAt: { gte: currentStart, lt: currentEnd },
    });
    expect(prisma.refund.findMany.mock.calls[0][0].where).toMatchObject({
      status: 'DONE',
      caseId: null,
    });
    expect(prisma.classEnrollment.count.mock.calls[0][0].where).toMatchObject({ status: 'BOOKED' });
  });

  it('exports the same numbers while keeping the existing CSV column layout', async () => {
    withFinancialEvents();

    const response = await report('export', { ...filters, format: 'csv' });

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toMatch(/^text\/csv/);
    expect(response.text).toContain('"2026-12-07","800","0","800",""');
    expect(response.text).toContain('"2026-12-09","0","100","-100",""');
  });

  it('returns empty periods and null percentage changes when the prior period has no revenue', async () => {
    const response = await report('revenue', { ...filters, compare: 'previous' });

    expect(response.status).toBe(200);
    expect(response.body.data.rows).toHaveLength(3);
    expect(response.body.data.comparison.percent).toEqual({
      revenue: null,
      refunded: null,
      net: null,
    });
  });

  it('uses Mondays for week keys and calculates the previous range across leap day', () => {
    expect(periodKey(new Date('2026-12-06T17:00:00Z'), 'week')).toBe('2026-12-07');
    expect(periodKey(new Date('2026-12-31T17:00:00Z'), 'quarter')).toBe('2027-Q1');
    expect(previousRange({ from: '2024-03-01', to: '2024-03-01' })).toEqual({
      from: '2024-02-29',
      to: '2024-02-29',
    });
  });

  it('rejects invalid ranges, oversized ranges and callers without report.view', async () => {
    expect((await report('dashboard', { from: filters.to, to: filters.from })).status).toBe(400);
    prisma.systemSetting.findUnique.mockResolvedValue({ value: '{"day":2}' });
    expect((await report('dashboard')).status).toBe(400);
    invalidateRoleCache();
    prisma.rolePermission.findMany.mockResolvedValue([{ permission: { code: P.DASHBOARD_VIEW } }]);
    expect((await report('dashboard')).status).toBe(403);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });
});
