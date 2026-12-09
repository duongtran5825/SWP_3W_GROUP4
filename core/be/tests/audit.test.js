import { PERMISSIONS as P } from '@scms/shared';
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
    $transaction: vi.fn(async (queries) => Promise.all(queries)),
    auditLog: { findMany: vi.fn(async () => []), count: vi.fn(async () => 0) },
    rolePermission: { findMany: vi.fn() },
    user: { findUnique: vi.fn() },
  },
}));

const requester = { id: 4, roleId: 2, status: 'ACTIVE', tokenVersion: 0 };
const actor = { id: 9, fullName: 'Nguyễn An' };
const endpoint = `${env.API_PREFIX}/audit-logs`;
const authenticated = (method = 'get') =>
  supertest(app)
    [method](endpoint)
    .set('Authorization', `Bearer ${signAccessToken({ sub: requester.id })}`);

beforeEach(() => {
  vi.resetAllMocks();
  invalidateRoleCache();
  prisma.user.findUnique.mockResolvedValue(requester);
  prisma.rolePermission.findMany.mockResolvedValue([{ permission: { code: P.AUDIT_READ } }]);
});

describe('S2-04: GET /audit-logs', () => {
  it('combines filters and paginates using the same conditions for rows and count', async () => {
    const entry = {
      id: 5,
      userId: actor.id,
      user: actor,
      action: 'UPDATE',
      entity: 'Invoice',
      entityId: '120',
      meta: { before: { status: 'PENDING' }, after: { status: 'PAID' } },
      ip: null,
      createdAt: '2026-12-07T00:00:00.000Z',
    };
    prisma.auditLog.findMany.mockResolvedValue([entry]);
    prisma.auditLog.count.mockResolvedValue(3);

    const response = await authenticated().query({
      page: 2,
      pageSize: 2,
      userId: actor.id,
      search: '  Nguyễn  ',
      action: 'UPDATE',
      entity: 'Invoice',
      entityId: '120',
      from: '2026-12-07T07:00:00+07:00',
      to: '2026-12-08',
    });

    const where = {
      userId: actor.id,
      user: { fullName: { contains: 'Nguyễn' } },
      action: 'UPDATE',
      entity: 'Invoice',
      entityId: '120',
      createdAt: {
        gte: new Date('2026-12-07T00:00:00Z'),
        lte: new Date('2026-12-08T00:00:00Z'),
      },
    };
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      data: [entry],
      meta: { page: 2, pageSize: 2, total: 3, totalPages: 2 },
    });
    expect(prisma.auditLog.findMany).toHaveBeenCalledWith({
      where,
      include: { user: { select: { id: true, fullName: true } } },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      skip: 2,
      take: 2,
    });
    expect(prisma.auditLog.count).toHaveBeenCalledWith({ where });
  });

  it('returns system entries without requiring a user relation', async () => {
    prisma.auditLog.findMany.mockResolvedValue([{ id: 6, user: null, userId: null }]);
    prisma.auditLog.count.mockResolvedValue(1);

    const response = await authenticated();

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual([{ id: 6, user: null, userId: null }]);
    expect(prisma.auditLog.count).toHaveBeenCalledWith({ where: {} });
  });

  it.each([
    { from: '2026-12-09', to: '2026-12-08' },
    { from: '2026-02-30' },
    { to: '2026-12-09T00:00:00' },
    { pageSize: 101 },
  ])('rejects invalid query %j before loading logs', async (query) => {
    expect((await authenticated().query(query)).status).toBe(400);
    expect(prisma.auditLog.findMany).not.toHaveBeenCalled();
  });

  it('requires authentication and audit.read', async () => {
    expect((await supertest(app).get(endpoint)).status).toBe(401);
    prisma.rolePermission.findMany.mockResolvedValue([{ permission: { code: P.USER_READ } }]);
    expect((await authenticated()).status).toBe(403);
    expect(prisma.auditLog.findMany).not.toHaveBeenCalled();
  });

  it('provides no audit write endpoint', async () => {
    expect((await authenticated('delete')).status).toBe(404);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });
});
