import { PERMISSIONS as P } from '@scms/shared';
import supertest from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../src/app.js';
import { signAccessToken } from '../src/common/utils/jwt.js';
import { prisma } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { invalidateRoleCache } from '../src/modules/permission/permission.service.js';

vi.mock('../src/config/db.js', async (importOriginal) => ({
  ...(await importOriginal()),
  prisma: {
    $transaction: vi.fn(),
    $queryRaw: vi.fn(),
    user: { findFirst: vi.fn(), findUnique: vi.fn() },
    rolePermission: { findMany: vi.fn() },
    systemSetting: { findUnique: vi.fn(), findMany: vi.fn(async () => []) },
    gymClass: { findUnique: vi.fn() },
    attendance: { findMany: vi.fn() },
    classEnrollment: { findUnique: vi.fn(), findMany: vi.fn(), count: vi.fn(), upsert: vi.fn() },
    classWaitlist: { count: vi.fn(), findMany: vi.fn(), updateMany: vi.fn() },
    invoice: { create: vi.fn(), update: vi.fn(), findUnique: vi.fn() },
    auditLog: { create: vi.fn() },
  },
}));

const now = new Date('2030-01-01T04:00:00Z');
const member = { id: 3, roleId: 1, status: 'ACTIVE', tokenVersion: 0 };
const staff = { id: 4, roleId: 2, status: 'ACTIVE', tokenVersion: 0 };
const course = {
  id: 5,
  name: 'Yoga',
  price: 200000,
  capacity: 1,
  status: 'OPEN',
  registrationStartAt: new Date('2030-01-01T03:00:00Z'),
  registrationEndAt: new Date('2030-01-02T00:00:00Z'),
  sessions: [
    { status: 'COMPLETED', startAt: new Date('2029-12-31T12:00:00Z') },
    { status: 'SCHEDULED', startAt: new Date('2030-01-02T12:00:00Z') },
  ],
  _count: { enrollments: 0 },
};
const hold = { id: 7, invoiceId: 12, status: 'PENDING_PAYMENT' };

const order = (actor, body) =>
  supertest(app)
    .post(`${env.API_PREFIX}/classes/${course.id}/orders`)
    .set('Authorization', `Bearer ${signAccessToken({ sub: actor.id })}`)
    .send(body);

const useExistingOrder = (invoice) => {
  prisma.classEnrollment.findUnique.mockResolvedValue(hold);
  prisma.invoice.findUnique.mockResolvedValue({
    id: hold.invoiceId,
    status: 'PENDING',
    ...invoice,
  });
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(now);
  invalidateRoleCache();
  prisma.$transaction.mockImplementation((work) => work(prisma));
  prisma.user.findFirst.mockResolvedValue(member);
  prisma.user.findUnique.mockImplementation(({ where }) =>
    where.id === member.id ? member : staff,
  );
  prisma.rolePermission.findMany.mockImplementation(({ where }) => [
    {
      permission: {
        code: where.roleId === member.roleId ? P.CLASS_ENROLL_SELF : P.CLASS_ENROLL_FOR_MEMBER,
      },
    },
  ]);
  prisma.gymClass.findUnique.mockResolvedValue(course);
  prisma.attendance.findMany.mockResolvedValue([]);
  prisma.classEnrollment.count.mockResolvedValue(0);
  prisma.classEnrollment.findMany.mockResolvedValue([]);
  prisma.classEnrollment.upsert.mockResolvedValue(hold);
  prisma.classWaitlist.count.mockResolvedValue(0);
  prisma.classWaitlist.findMany.mockResolvedValue([]);
  prisma.invoice.create.mockResolvedValue({ id: hold.invoiceId });
  prisma.invoice.update.mockImplementation(({ data }) => ({
    ...prisma.invoice.create.mock.calls[0][0].data,
    ...data,
    id: hold.invoiceId,
    status: 'PENDING',
  }));
});

afterEach(() => vi.useRealTimers());

describe('S2-01: POST /classes/:id/orders', () => {
  it('blocks staff booking when the member reached the no-show threshold', async () => {
    prisma.attendance.findMany.mockResolvedValue([
      { session: { endAt: now } },
      { session: { endAt: new Date('2029-12-30T12:00:00Z') } },
      { session: { endAt: new Date('2029-12-28T12:00:00Z') } },
    ]);
    const response = await order(staff, { memberId: member.id });
    expect(response.status).toBe(422);
    expect(response.body.message).toMatch(/Tạm chặn đăng ký/u);
    expect(prisma.invoice.create).not.toHaveBeenCalled();
  });

  it('creates a course invoice priced by remaining sessions and links a pending hold', async () => {
    const response = await order(member, { channel: 'COUNTER' });

    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({
      userId: member.id,
      classId: course.id,
      kind: 'COURSE',
      status: 'PENDING',
      channel: 'ONLINE',
      amount: 100000,
      sessionCount: 1,
      totalSessions: 2,
    });
    expect(prisma.classEnrollment.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        create: expect.objectContaining({
          memberId: member.id,
          enrolledBy: member.id,
          status: 'PENDING_PAYMENT',
          invoiceId: response.body.data.id,
          holdExpiresAt: new Date(response.body.data.expiresAt),
        }),
      }),
    );
    expect(prisma.$queryRaw).toHaveBeenCalledOnce();
  });

  it('defaults to counter when an authorized employee specifies a member', async () => {
    const response = await order(staff, { memberId: member.id });

    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({ channel: 'COUNTER', userId: member.id });
    expect(prisma.classEnrollment.upsert.mock.calls[0][0].create.enrolledBy).toBe(staff.id);
  });

  it('rejects booking outside the permission scope before accessing the order transaction', async () => {
    expect((await order(staff, {})).status).toBe(403);
    expect((await order(member, { memberId: staff.id })).status).toBe(403);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('reuses the same invoice before the deadline and rejects a channel change', async () => {
    const expiresAt = new Date(now.getTime() + 1);
    useExistingOrder({ channel: 'ONLINE', expiresAt });

    const response = await order(member, {});
    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({
      id: hold.invoiceId,
      expiresAt: expiresAt.toISOString(),
    });
    expect((await order(staff, { memberId: member.id })).status).toBe(409);
    expect(prisma.invoice.create).not.toHaveBeenCalled();
    expect(prisma.classEnrollment.upsert).not.toHaveBeenCalled();
  });

  it.each(['ONLINE', 'COUNTER'])(
    'rejects an expired %s hold still pending in the worker',
    async (channel) => {
      useExistingOrder({ channel, expiresAt: now });

      const response = await order(staff, { memberId: member.id, channel });

      expect(response.status).toBe(409);
      expect(response.body.message).toContain('đã hết hạn thanh toán');
      expect(prisma.invoice.create).not.toHaveBeenCalled();
      expect(prisma.classEnrollment.upsert).not.toHaveBeenCalled();
    },
  );
});
