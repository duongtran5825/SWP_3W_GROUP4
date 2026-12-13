import { PERMISSIONS as P } from '@scms/shared';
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
    $queryRaw: vi.fn(),
    $transaction: vi.fn(),
    auditLog: { create: vi.fn() },
    role: { findUnique: vi.fn(), update: vi.fn() },
    rolePermission: { findMany: vi.fn() },
    user: { findUnique: vi.fn() },
  },
}));

const actor = { id: 1, roleId: 1, status: Enums.UserStatus.ACTIVE, tokenVersion: 0 };
const memberRole = {
  id: 4,
  isSystem: true,
  isDefault: true,
  registrationEnabled: true,
  permissions: [{ permission: { code: P.CLASS_ENROLL_SELF } }],
  _count: { users: 20 },
};
let role;

const toggle = () =>
  supertest(app)
    .patch(`${env.API_PREFIX}/roles/${memberRole.id}/default`)
    .set('Authorization', `Bearer ${signAccessToken({ sub: actor.id })}`);

beforeEach(() => {
  vi.resetAllMocks();
  invalidateRoleCache();
  role = { ...memberRole };
  prisma.$transaction.mockImplementation((work) => work(prisma));
  prisma.user.findUnique.mockResolvedValue(actor);
  prisma.rolePermission.findMany.mockResolvedValue([{ permission: { code: P.ROLE_UPDATE } }]);
  prisma.role.findUnique.mockImplementation(async () => role);
  prisma.role.update.mockImplementation(async ({ data }) => {
    role = { ...role, ...data };
    return role;
  });
});

it('bật tắt đăng ký mà vẫn giữ dấu hiệu nhận diện hội viên và tương thích yêu cầu bật cũ', async () => {
  const disabled = await toggle().send({ enabled: false });
  expect(disabled.status).toBe(200);
  expect(disabled.body.data).toMatchObject({
    registrationEnabled: false,
    isDefault: true,
    userCount: 20,
  });
  expect(prisma.role.update).toHaveBeenLastCalledWith(
    expect.objectContaining({ data: { registrationEnabled: false } }),
  );
  const enabled = await toggle();
  expect(enabled.status).toBe(200);
  expect(enabled.body.data).toMatchObject({ registrationEnabled: true, isDefault: true });
});

it('từ chối bật vai trò có quyền quản trị và yêu cầu quyền chỉnh sửa vai trò', async () => {
  role = {
    ...memberRole,
    registrationEnabled: false,
    permissions: [{ permission: { code: P.ROLE_UPDATE } }],
  };
  expect((await toggle().send({ enabled: true })).status).toBe(422);
  expect(prisma.role.update).not.toHaveBeenCalled();
  invalidateRoleCache();
  prisma.rolePermission.findMany.mockResolvedValue([{ permission: { code: P.ROLE_READ } }]);
  expect((await toggle().send({ enabled: true })).status).toBe(403);
});
