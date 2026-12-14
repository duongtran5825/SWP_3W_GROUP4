import { PERMISSIONS } from '@scms/shared';
import supertest from 'supertest';
import { beforeEach, expect, it, vi } from 'vitest';
import { app } from '../src/app.js';
import { signAccessToken } from '../src/common/utils/jwt.js';
import { Enums, prisma } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { invalidateRoleCache } from '../src/modules/permission/permission.service.js';

vi.mock('../src/config/db.js', async (importOriginal) => ({
  ...(await importOriginal()),
  prisma: {
    $transaction: vi.fn(),
    $queryRaw: vi.fn(),
    attendance: { findUnique: vi.fn(), create: vi.fn(), delete: vi.fn() },
    auditLog: { create: vi.fn() },
    classEnrollment: { findUnique: vi.fn() },
    classSession: { findUnique: vi.fn() },
    rolePermission: { findMany: vi.fn() },
    systemSetting: { findUnique: vi.fn() },
    user: { findUnique: vi.fn() },
  },
}));

const member = { id: 3, roleId: 4, status: Enums.UserStatus.ACTIVE, tokenVersion: 0 };
const session = {
  id: 9,
  classId: 8,
  status: Enums.SessionStatus.SCHEDULED,
  gymClass: { status: Enums.ClassStatus.OPEN },
  startAt: new Date('2099-12-01T00:00:00Z'),
};
const request = (method) =>
  supertest(app)
    [method](`${env.API_PREFIX}/classes/sessions/${session.id}/excuse`)
    .set('Authorization', `Bearer ${signAccessToken({ sub: member.id })}`);

beforeEach(() => {
  vi.resetAllMocks();
  invalidateRoleCache();
  prisma.$transaction.mockImplementation((work) => work(prisma));
  prisma.user.findUnique.mockResolvedValue(member);
  prisma.rolePermission.findMany.mockResolvedValue([
    { permission: { code: PERMISSIONS.CLASS_CANCEL_SELF } },
  ]);
  prisma.classSession.findUnique.mockResolvedValue(session);
  prisma.classEnrollment.findUnique.mockResolvedValue({ status: Enums.EnrollmentStatus.BOOKED });
});

it('lets an enrolled member excuse their own session and cancel without a body', async () => {
  const recorded = {
    id: 2,
    memberId: member.id,
    sessionId: session.id,
    status: Enums.AttendanceStatus.EXCUSED,
  };
  prisma.attendance.create.mockResolvedValue(recorded);
  expect((await request('post').send({})).status).toBe(200);
  expect(prisma.attendance.create).toHaveBeenCalledWith({
    data: expect.objectContaining({
      memberId: member.id,
      sessionId: session.id,
      status: Enums.AttendanceStatus.EXCUSED,
    }),
  });

  prisma.attendance.findUnique.mockResolvedValue(recorded);
  expect((await request('delete')).status).toBe(200);
  expect(prisma.attendance.delete).toHaveBeenCalledWith({ where: { id: recorded.id } });
  expect(prisma.auditLog.create).toHaveBeenCalledTimes(2);
});

it('rejects another member ID, an expired window, and existing attendance', async () => {
  expect((await request('post').send({ memberId: member.id + 1 })).status).toBe(403);
  prisma.classSession.findUnique.mockResolvedValueOnce({ ...session, startAt: new Date(0) });
  expect((await request('post').send({})).status).toBe(422);
  prisma.attendance.findUnique.mockResolvedValueOnce({ status: Enums.AttendanceStatus.PRESENT });
  expect((await request('post').send({})).status).toBe(422);
  expect(prisma.attendance.create).not.toHaveBeenCalled();
  expect(prisma.auditLog.create).not.toHaveBeenCalled();
});
