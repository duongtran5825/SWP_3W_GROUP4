import { PERMISSIONS as P } from '@scms/shared';
import supertest from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../src/app.js';
import { signAccessToken } from '../src/common/utils/jwt.js';
import { prisma } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { invalidateRoleCache } from '../src/modules/permission/permission.service.js';

vi.mock('../src/modules/class/class-waitlist.service.js', () => ({
  promoteWaitlist: vi.fn(async () => {}),
}));
vi.mock('../src/modules/notification/notification.service.js', () => ({
  createForUsers: vi.fn(async () => {}),
}));

vi.mock('../src/config/db.js', async (importOriginal) => ({
  ...(await importOriginal()),
  prisma: {
    $queryRaw: vi.fn(),
    $transaction: vi.fn(),
    user: { findUnique: vi.fn(), update: vi.fn() },
    rolePermission: { findMany: vi.fn() },
    gymClass: { findMany: vi.fn() },
    classEnrollment: { findMany: vi.fn(), update: vi.fn() },
    classWaitlist: { findMany: vi.fn(), updateMany: vi.fn() },
    auditLog: { create: vi.fn() },
    notification: { createMany: vi.fn() },
  },
}));

const admin = { id: 1, roleId: 1, status: 'ACTIVE', tokenVersion: 0 };
const targetId = 55;
const token = signAccessToken({ sub: admin.id });

beforeEach(() => {
  vi.resetAllMocks();
  invalidateRoleCache();
  prisma.user.findUnique.mockImplementation(async ({ where }) => {
    if (where.id === admin.id) return admin;
    if (where.id === targetId) return { id: targetId, status: 'ACTIVE' };
    return null;
  });
  prisma.rolePermission.findMany.mockResolvedValue([{ permission: { code: P.USER_DELETE } }]);
  prisma.$transaction.mockImplementation((work) => work(prisma));
  prisma.$queryRaw.mockResolvedValue([{ id: 1 }]);
});

describe('S3-29: khoá tài khoản đang có lịch', () => {
  it('chặn khoá khi có lịch dạy hoặc yêu cầu xác nhận khi có booking tương lai', async () => {
    prisma.gymClass.findMany.mockResolvedValueOnce([{ id: 9, name: 'Yoga Sáng' }]);
    prisma.classEnrollment.findMany.mockResolvedValueOnce([]);

    const coachRes = await supertest(app)
      .patch(`${env.API_PREFIX}/users/${targetId}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'INACTIVE' });
    expect(coachRes.status).toBe(409);

    prisma.gymClass.findMany.mockResolvedValueOnce([]);
    prisma.classEnrollment.findMany.mockResolvedValueOnce([
      { id: 100, classId: 9, gymClass: { name: 'Yoga Sáng', sessions: [] } },
    ]);

    const needConfirm = await supertest(app)
      .patch(`${env.API_PREFIX}/users/${targetId}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'INACTIVE' });
    expect(needConfirm.status).toBe(409);

    prisma.gymClass.findMany.mockResolvedValueOnce([]);
    prisma.classEnrollment.findMany.mockResolvedValueOnce([
      { id: 100, classId: 9, gymClass: { name: 'Yoga Sáng', sessions: [] } },
    ]);
    prisma.classWaitlist.findMany.mockResolvedValueOnce([]);
    prisma.user.update.mockResolvedValueOnce({
      id: targetId,
      email: 'u@scms.test',
      fullName: 'Member',
      phone: null,
      status: 'INACTIVE',
      emailVerifiedAt: null,
      roleId: 3,
      createdAt: new Date(),
      updatedAt: new Date(),
      role: { id: 3, code: 'MEMBER', name: 'Hội viên', permissions: [] },
      coachSubjects: [],
    });

    const okRes = await supertest(app)
      .patch(`${env.API_PREFIX}/users/${targetId}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'INACTIVE', confirmed: true });
    expect(okRes.status).toBe(200);
    expect(prisma.classEnrollment.update).toHaveBeenCalledTimes(1);
  });
});
