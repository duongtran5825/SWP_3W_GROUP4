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
    operatingFrame: { findMany: vi.fn() },
    rolePermission: { findMany: vi.fn() },
    user: { findUnique: vi.fn() },
  },
}));

const actor = { id: 1, roleId: 2, status: Enums.UserStatus.ACTIVE, tokenVersion: 0 };
const listFrames = () => supertest(app).get(`${env.API_PREFIX}/operating-frames`);
const authenticatedList = () =>
  listFrames().set('Authorization', `Bearer ${signAccessToken({ sub: actor.id })}`);

beforeEach(() => {
  vi.resetAllMocks();
  invalidateRoleCache();
  prisma.user.findUnique.mockResolvedValue(actor);
});

it('exposes the operating frame list to users who can create classes', async () => {
  const frames = [{ id: 1, name: 'Ca sáng', startTime: '06:00', endTime: '12:00', isActive: true }];
  prisma.rolePermission.findMany.mockResolvedValue([
    { permission: { code: PERMISSIONS.CLASS_CREATE } },
  ]);
  prisma.operatingFrame.findMany.mockResolvedValue(frames);

  const response = await authenticatedList();

  expect(response.status).toBe(200);
  expect(response.body.data).toEqual(frames);
});

it('keeps authentication and permission checks on the list', async () => {
  prisma.rolePermission.findMany.mockResolvedValue([]);

  expect((await listFrames()).status).toBe(401);
  expect((await authenticatedList()).status).toBe(403);
  expect(prisma.operatingFrame.findMany).not.toHaveBeenCalled();
});
