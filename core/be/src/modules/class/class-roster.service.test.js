import { PERMISSIONS as P } from '@scms/shared';
import supertest from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../../app.js';
import { signAccessToken } from '../../common/utils/jwt.js';
import { prisma } from '../../config/db.js';
import { env } from '../../config/env.js';
import { invalidateRoleCache } from '../permission/permission.service.js';

vi.mock('../../config/db.js', async (importOriginal) => ({
  ...(await importOriginal()),
  prisma: {
    gymClass: { findUnique: vi.fn() },
    classEnrollment: { findMany: vi.fn(async () => []) },
    auditLog: { findMany: vi.fn(async () => []) },
    user: { findUnique: vi.fn(), findMany: vi.fn(async () => []) },
    rolePermission: { findMany: vi.fn() },
  },
}));

const viewer = { id: 9, roleId: 8, status: 'ACTIVE', tokenVersion: 0 };
const classroom = { id: 7, coachId: 6, sessions: [] };

const grant = (...codes) => {
  prisma.rolePermission.findMany.mockResolvedValue(codes.map((code) => ({ permission: { code } })));
};

const roster = (classId = classroom.id) =>
  supertest(app)
    .get(`${env.API_PREFIX}/classes/${classId}/roster`)
    .set('Authorization', `Bearer ${signAccessToken({ sub: viewer.id })}`);

beforeEach(() => {
  vi.resetAllMocks();
  invalidateRoleCache();
  prisma.user.findUnique.mockResolvedValue(viewer);
  prisma.gymClass.findUnique.mockResolvedValue(classroom);
});

describe('S2-03: GET /classes/:id/roster', () => {
  it('returns registrations and audit history for a manager outside the teaching assignment', async () => {
    grant(P.CLASS_READ_ALL);
    const items = [
      { id: 21, status: 'BOOKED', member: { id: 4, fullName: 'Nguyễn An' } },
      { id: 22, status: 'PENDING_PAYMENT', member: { id: 5, fullName: 'Trần Bình' } },
      { id: 23, status: 'CANCELLED', member: { id: 10, fullName: 'Lê Hòa' } },
    ];
    const log = { id: 50, userId: 2, entityId: '21', action: 'CREATE' };
    const actor = { id: 2, fullName: 'Quản lý' };
    prisma.classEnrollment.findMany.mockResolvedValue(items);
    prisma.auditLog.findMany.mockResolvedValue([log]);
    prisma.user.findMany.mockResolvedValue([actor]);

    const response = await roster();

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual({ items, history: [{ ...log, actor }] });
    expect(prisma.classEnrollment.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { classId: classroom.id } }),
    );
    expect(prisma.auditLog.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { entity: 'ClassEnrollment', entityId: { in: ['21', '22', '23'] } },
      }),
    );
  });

  it('allows a viewer with roster permission who is the assigned class coach', async () => {
    grant(P.CLASS_VIEW_ROSTER);
    prisma.gymClass.findUnique.mockResolvedValue({ ...classroom, coachId: viewer.id });

    const response = await roster();

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual({ items: [], history: [] });
  });

  it('allows a substitute assigned to a session when they have teaching schedule permission', async () => {
    grant(P.SCHEDULE_VIEW_TEACHING);
    prisma.gymClass.findUnique.mockResolvedValue({
      ...classroom,
      sessions: [{ coachId: viewer.id, status: 'SCHEDULED' }],
    });

    expect((await roster()).status).toBe(200);
  });

  it.each([P.CLASS_VIEW_ROSTER, P.SCHEDULE_VIEW_TEACHING])(
    'denies a viewer with %s outside their teaching scope',
    async (permission) => {
      grant(permission);

      expect((await roster()).status).toBe(403);
      expect(prisma.classEnrollment.findMany).not.toHaveBeenCalled();
      expect(prisma.auditLog.findMany).not.toHaveBeenCalled();
    },
  );

  it('denies a viewer assigned only to a cancelled session', async () => {
    grant(P.CLASS_VIEW_ROSTER, P.SCHEDULE_VIEW_TEACHING);
    prisma.gymClass.findUnique.mockResolvedValue({
      ...classroom,
      sessions: [{ coachId: viewer.id, status: 'CANCELLED' }],
    });

    expect((await roster()).status).toBe(403);
    expect(prisma.classEnrollment.findMany).not.toHaveBeenCalled();
  });

  it('denies users with only the general class read permission', async () => {
    grant(P.CLASS_READ);
    prisma.gymClass.findUnique.mockResolvedValue({ ...classroom, coachId: viewer.id });

    expect((await roster()).status).toBe(403);
    expect(prisma.gymClass.findUnique).not.toHaveBeenCalled();
  });

  it('returns not found for an unknown class', async () => {
    grant(P.CLASS_READ_ALL);
    prisma.gymClass.findUnique.mockResolvedValue(null);

    expect((await roster(999)).status).toBe(404);
    expect(prisma.classEnrollment.findMany).not.toHaveBeenCalled();
  });

  it('requires authentication', async () => {
    const response = await supertest(app).get(`${env.API_PREFIX}/classes/${classroom.id}/roster`);

    expect(response.status).toBe(401);
    expect(prisma.gymClass.findUnique).not.toHaveBeenCalled();
  });
});
