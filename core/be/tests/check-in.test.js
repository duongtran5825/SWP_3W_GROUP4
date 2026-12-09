import { PERMISSIONS } from '@scms/shared';
import supertest from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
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
    user: { findUnique: vi.fn(), findFirst: vi.fn() },
    rolePermission: { findMany: vi.fn() },
    classEnrollment: { findFirst: vi.fn() },
    checkIn: { create: vi.fn() },
    auditLog: { create: vi.fn() },
  },
}));

const actor = { id: 1, roleId: 2, status: Enums.UserStatus.ACTIVE, tokenVersion: 0 };
const memberId = 5;
const checkInId = 10;
const postCheckIn = () =>
  supertest(app)
    .post(`${env.API_PREFIX}/check-ins`)
    .set('Authorization', `Bearer ${signAccessToken({ sub: actor.id })}`)
    .send({ memberId });

beforeEach(() => {
  vi.resetAllMocks();
  invalidateRoleCache();
  prisma.user.findUnique.mockResolvedValue(actor);
  prisma.rolePermission.findMany.mockResolvedValue([
    { permission: { code: PERMISSIONS.ATTENDANCE_CHECK_IN } },
  ]);
  prisma.$transaction.mockImplementation((work) => work(prisma));
  prisma.user.findFirst.mockResolvedValue({ status: Enums.UserStatus.ACTIVE });
  prisma.classEnrollment.findFirst.mockResolvedValue(null);
  prisma.checkIn.create.mockImplementation(async ({ data }) => ({
    id: checkInId,
    sessionId: null,
    ...data,
  }));
});

describe('S2-10: check-in tại quầy', () => {
  it('records a general check-in for a member with a BOOKED course in OPEN or CLOSED status', async () => {
    prisma.classEnrollment.findFirst.mockResolvedValue({ id: 12 });

    const response = await postCheckIn();

    expect(prisma.user.findFirst).toHaveBeenCalledWith({
      where: { id: memberId, role: { isDefault: true } },
      select: { status: true },
    });
    expect(prisma.classEnrollment.findFirst).toHaveBeenCalledWith({
      where: {
        memberId,
        status: Enums.EnrollmentStatus.BOOKED,
        gymClass: { status: { in: [Enums.ClassStatus.OPEN, Enums.ClassStatus.CLOSED] } },
      },
      select: { id: true },
    });
    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({
      id: checkInId,
      memberId,
      actorId: actor.id,
      sessionId: null,
      kind: Enums.CheckInKind.GENERAL,
      warning: null,
    });
  });

  it('returns and persists the warning with the check-in and its audit when no course qualifies', async () => {
    const response = await postCheckIn();

    expect(response.status).toBe(201);
    const warning = response.body.data.warning;
    expect(warning).toBe('Hội viên chưa có khóa học đang đăng ký');
    expect(prisma.checkIn.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ memberId, actorId: actor.id, warning }),
    });
    expect(prisma.auditLog.create).toHaveBeenCalledWith({
      data: {
        userId: actor.id,
        action: 'CREATE',
        entity: 'CheckIn',
        entityId: String(checkInId),
        meta: { memberId, warning },
      },
    });
  });

  it.each([
    { target: 'missing or outside the member directory', member: null, status: 404 },
    { target: 'inactive', member: { status: Enums.UserStatus.INACTIVE }, status: 422 },
  ])('rejects a target that is $target before creating a record', async ({ member, status }) => {
    prisma.user.findFirst.mockResolvedValue(member);

    expect((await postCheckIn()).status).toBe(status);
    expect(prisma.classEnrollment.findFirst).not.toHaveBeenCalled();
    expect(prisma.checkIn.create).not.toHaveBeenCalled();
    expect(prisma.auditLog.create).not.toHaveBeenCalled();
  });

  it('requires the existing check-in permission', async () => {
    prisma.rolePermission.findMany.mockResolvedValue([]);

    expect((await postCheckIn()).status).toBe(403);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });
});
