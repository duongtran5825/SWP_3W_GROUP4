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
