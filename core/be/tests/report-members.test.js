import { PERMISSIONS as P, SETTING_KEYS as K } from '@scms/shared';
import supertest from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../src/app.js';
import { signAccessToken } from '../src/common/utils/jwt.js';
import { prisma } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { invalidateRoleCache } from '../src/modules/permission/permission.service.js';

vi.mock('../src/config/db.js', async (importOriginal) => ({
  ...(await importOriginal()),
  prisma: {
    $transaction: vi.fn(),
    user: { findUnique: vi.fn(), findMany: vi.fn(async () => []) },
    rolePermission: { findMany: vi.fn() },
    systemSetting: { findUnique: vi.fn() },
    classEnrollment: { findMany: vi.fn(async () => []) },
    gymClass: { findMany: vi.fn(async () => []) },
  },
}));

const manager = { id: 2, roleId: 1, status: 'ACTIVE', tokenVersion: 0 };
const token = signAccessToken({ sub: manager.id });

beforeEach(() => {
  vi.resetAllMocks();
  invalidateRoleCache();
  prisma.user.findUnique.mockResolvedValue(manager);
  prisma.rolePermission.findMany.mockResolvedValue([{ permission: { code: P.REPORT_VIEW } }]);
  prisma.$transaction.mockImplementation((work) => work(prisma));
  prisma.systemSetting.findUnique.mockImplementation(async ({ where }) => {
    if (where.key === K.REPORT_MAX_DAYS_BY_GROUP)
      return { value: JSON.stringify({ day: 31, week: 180, month: 366, quarter: 366, year: 366 }) };
    return null;
  });
});

describe('S3-35: báo cáo hội viên và xuất file', () => {
  it('trả thống kê hội viên mới, đăng ký và độ lấp đầy theo kỳ', async () => {
    const day1 = new Date('2026-12-07T02:00:00Z');
    prisma.user.findMany.mockResolvedValue([{ createdAt: day1 }]);
    prisma.classEnrollment.findMany.mockResolvedValue([
      { enrolledAt: day1, cancelledAt: null, status: 'BOOKED' },
    ]);
    prisma.gymClass.findMany.mockResolvedValue([
      {
        capacity: 10,
        sessions: [{ startAt: day1 }],
        enrollments: [{ enrolledAt: day1, cancelledAt: null, status: 'BOOKED' }],
      },
    ]);

    const res = await supertest(app)
      .get(`${env.API_PREFIX}/reports/members`)
      .set('Authorization', `Bearer ${token}`)
      .query({ from: '2026-12-07', to: '2026-12-08', groupBy: 'day' });

    expect(res.status).toBe(200);
    expect(res.body.data.rows).toHaveLength(2);
    expect(res.body.data.rows[0]).toMatchObject({
      date: '2026-12-07',
      newMembers: 1,
      activeCourses: 1,
      newEnrollments: 1,
      seats: 10,
      booked: 1,
      occupancyPercent: 10,
    });
  });

  it('S3-09: giữ lớp chưa có đăng ký và dùng biên kỳ theo giờ Việt Nam', async () => {
    const start = new Date('2026-12-05T17:00:00Z');
    const monday = new Date('2026-12-06T17:00:00Z');
    const registered = { enrolledAt: start, cancelledAt: monday };
    prisma.user.findMany.mockResolvedValue([{ createdAt: start }, { createdAt: monday }]);
    prisma.classEnrollment.findMany.mockResolvedValue([registered]);
    prisma.gymClass.findMany.mockResolvedValue([
      {
        capacity: 10,
        sessions: [{ startAt: start }, { startAt: monday }],
        enrollments: [registered],
      },
      { capacity: 8, sessions: [{ startAt: monday }], enrollments: [] },
    ]);
    const res = await supertest(app)
      .get(`${env.API_PREFIX}/reports/members`)
      .set('Authorization', `Bearer ${token}`)
      .query({ from: '2026-12-06', to: '2026-12-07', groupBy: 'week' });
    expect(res.status).toBe(200);
    expect(res.body.data.rows).toMatchObject([
      {
        date: '2026-11-30',
        newMembers: 1,
        activeCourses: 1,
        newEnrollments: 1,
        cancelledEnrollments: 0,
        seats: 10,
        booked: 1,
        occupancyPercent: 10,
      },
      {
        date: '2026-12-07',
        newMembers: 1,
        activeCourses: 2,
        newEnrollments: 0,
        cancelledEnrollments: 1,
        seats: 18,
        booked: 0,
        occupancyPercent: 0,
      },
    ]);
  });

  it('S3-09: chỉ lấy đăng ký đã xác nhận và vẫn lọc được lớp chưa có học viên', async () => {
    prisma.user.findMany.mockResolvedValue([]);
    prisma.classEnrollment.findMany.mockResolvedValue([]);
    prisma.gymClass.findMany.mockResolvedValue([]);
    const res = await supertest(app)
      .get(`${env.API_PREFIX}/reports/members`)
      .set('Authorization', `Bearer ${token}`)
      .query({ from: '2026-12-07', to: '2026-12-07', classId: 42 });
    expect(res.status).toBe(200);
    const confirmed = [
      { status: 'BOOKED' },
      {
        status: 'CANCELLED',
        cancelledAt: { not: null },
        OR: [{ invoiceId: null }, { invoice: { status: { in: ['PAID', 'REFUNDED'] } } }],
      },
    ];
    const [classQuery] = prisma.gymClass.findMany.mock.calls[0];
    expect(classQuery.where).toMatchObject({ id: 42 });
    expect(classQuery.where).not.toHaveProperty('enrollments');
    expect(classQuery.select.enrollments.where.OR).toEqual(confirmed);
    expect(prisma.classEnrollment.findMany.mock.calls[0][0].where.OR).toEqual(confirmed);
    expect(prisma.user.findMany.mock.calls[0][0].where.classEnrollments.some.OR).toEqual(confirmed);
  });

  it('xuất báo cáo hội viên định dạng CSV hợp lệ', async () => {
    prisma.user.findMany.mockResolvedValue([]);
    prisma.classEnrollment.findMany.mockResolvedValue([]);
    prisma.gymClass.findMany.mockResolvedValue([]);

    const res = await supertest(app)
      .get(`${env.API_PREFIX}/reports/members/export`)
      .set('Authorization', `Bearer ${token}`)
      .query({ from: '2026-12-07', to: '2026-12-07', groupBy: 'day', format: 'csv' });

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/csv');
    expect(res.text).toContain('Hội viên mới');
  });
});
