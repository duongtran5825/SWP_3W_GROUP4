import { PERMISSIONS as P } from '@scms/shared';
import supertest from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../src/app.js';
import { signAccessToken } from '../src/common/utils/jwt.js';
import { prisma } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { invalidateRoleCache } from '../src/modules/permission/permission.service.js';
import {
  enrollment,
  gymClass,
  invoice,
  member,
  now,
  other,
  reason,
  staff,
} from './helpers/course-cancellation-fixture.js';

vi.mock('../src/config/db.js', async (importOriginal) => ({
  ...(await importOriginal()),
  prisma: {
    $transaction: vi.fn(),
    $queryRaw: vi.fn(),
    user: { findUnique: vi.fn(), findUniqueOrThrow: vi.fn(), findMany: vi.fn(async () => []) },
    rolePermission: { findMany: vi.fn() },
    systemSetting: { findUnique: vi.fn() },
    classEnrollment: { findUnique: vi.fn(), update: vi.fn() },
    invoice: { findUniqueOrThrow: vi.fn() },
    purchaseChange: {
      count: vi.fn(async () => 0),
      create: vi.fn(),
      update: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(async () => []),
    },
    refund: { create: vi.fn() },
    auditLog: { create: vi.fn(), findMany: vi.fn(async () => []) },
    notification: { createMany: vi.fn(async () => ({ count: 1 })) },
    classWaitlist: { updateMany: vi.fn() },
    gymClass: { findUnique: vi.fn() },
  },
}));

const changeId = 10;
const refundId = 11;

const requestAs = (method, path, actor) =>
  supertest(app)
    [method](`${env.API_PREFIX}${path}`)
    .set('Authorization', `Bearer ${signAccessToken({ sub: actor.id })}`);
const cancel = (actor, body = {}) =>
  requestAs('post', `/enrollments/${enrollment.id}/cancel`, actor).send(body);
const preview = (actor) => requestAs('get', `/enrollments/${enrollment.id}/cancel-preview`, actor);
const history = (actor) => requestAs('get', `/course-cancellations/${changeId}`, actor);

const expectNoCancellation = () => {
  expect(prisma.classEnrollment.update).not.toHaveBeenCalled();
  expect(prisma.purchaseChange.create).not.toHaveBeenCalled();
  expect(prisma.refund.create).not.toHaveBeenCalled();
  expect(prisma.auditLog.create).not.toHaveBeenCalled();
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(now);
  invalidateRoleCache();
  prisma.$transaction.mockImplementation((work) =>
    typeof work === 'function' ? work(prisma) : Promise.all(work),
  );
  prisma.user.findUnique.mockImplementation(({ where }) =>
    [member, staff, other].find((user) => user.id === where.id),
  );
  prisma.rolePermission.findMany.mockImplementation(({ where }) => [
    {
      permission: {
        code: where.roleId === staff.roleId ? P.CLASS_ENROLL_FOR_MEMBER : P.CLASS_CANCEL_SELF,
      },
    },
  ]);
  prisma.user.findUniqueOrThrow.mockResolvedValue(member);
  prisma.classEnrollment.findUnique.mockResolvedValue(enrollment);
  prisma.invoice.findUniqueOrThrow.mockResolvedValue(invoice);
  prisma.gymClass.findUnique.mockResolvedValue(gymClass);
  prisma.purchaseChange.create.mockImplementation(({ data }) => ({
    ...data,
    id: changeId,
    createdAt: now,
  }));
  prisma.refund.create.mockImplementation(({ data }) => ({
    ...data,
    id: refundId,
    status: 'PENDING',
  }));
  prisma.purchaseChange.update.mockImplementation(async ({ data }) => ({
    ...(await prisma.purchaseChange.create.mock.results[0].value),
    ...data,
  }));
});

afterEach(() => vi.useRealTimers());

describe('S2-02: hủy khóa hộ và lịch sử', () => {
  it('records the staff actor, member, reason and pending refund in cancellation history', async () => {
    expect((await preview(staff)).body.data).toMatchObject({
      refundAmount: invoice.amount,
      fee: 0,
    });
    const response = await cancel(staff, { reason: ` ${reason} ` });
    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({ userId: member.id, actorId: staff.id, refundId });
    expect(prisma.classEnrollment.update).toHaveBeenCalledWith({
      where: { id: enrollment.id },
      data: expect.objectContaining({ status: 'CANCELLED', cancelledBy: staff.id }),
    });
    expect(prisma.refund.create).toHaveBeenCalledWith({
      data: { invoiceId: invoice.id, amount: invoice.amount, requestedById: staff.id, reason },
    });
    expect(prisma.notification.createMany).toHaveBeenCalledWith({
      data: [expect.objectContaining({ userId: member.id, kind: 'CLASS_CHANGED' })],
      skipDuplicates: true,
    });

    const audit = prisma.auditLog.create.mock.calls[0][0].data;
    expect(audit).toMatchObject({ userId: staff.id, action: 'DELETE', meta: { reason } });
    prisma.auditLog.findMany.mockImplementation(({ where }) =>
      [{ ...audit, action: 'UPDATE', meta: {} }, audit].filter(
        (log) => !where.action || log.action === where.action,
      ),
    );
    prisma.purchaseChange.findFirst.mockImplementation(async ({ where }) =>
      where.userId === member.id
        ? {
            ...response.body.data,
            user: member,
            actor: staff,
            fromInvoice: invoice,
            refund: await prisma.refund.create.mock.results[0].value,
            creditTransactions: [],
          }
        : null,
    );
    const entry = await history(member);
    expect(entry.status).toBe(200);
    expect(entry.body.data).toMatchObject({
      member: { id: member.id },
      actor: { id: staff.id },
      reason,
      purchasedSessions: 1,
      remainingSessions: 1,
      refundAmount: invoice.amount,
      refund: { id: refundId, status: 'PENDING' },
    });
    expect((await history(other)).status).toBe(404);
    const complete = await requestAs('post', `/refunds/${refundId}/complete`, staff).send({
      reference: 'REF-123',
    });
    expect(complete.status).toBe(403);
  });

  it('denies preview and cancellation of another member with only the self permission', async () => {
    expect((await preview(other)).status).toBe(403);
    expect((await cancel(other, { reason })).status).toBe(403);
    expectNoCancellation();
  });

  it('scopes history lists to the signed-in member or a staff-selected member', async () => {
    expect((await requestAs('get', '/course-cancellations/me', member)).status).toBe(200);
    expect(
      (await requestAs('get', `/course-cancellations?memberId=${other.id}`, staff)).status,
    ).toBe(200);
    expect(
      (await requestAs('get', `/course-cancellations?memberId=${other.id}`, member)).status,
    ).toBe(403);
    expect(prisma.purchaseChange.findMany).toHaveBeenCalledTimes(2);
    expect(prisma.purchaseChange.findMany).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({ where: { kind: 'CANCEL_COURSE', userId: member.id } }),
    );
    expect(prisma.purchaseChange.findMany).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ where: { kind: 'CANCEL_COURSE', userId: other.id } }),
    );
  });

  it('requires a nonblank reason for staff but preserves self-cancellation without a reason', async () => {
    expect((await cancel(staff)).status).toBe(400);
    expect((await cancel(staff, { reason: '   ' })).status).toBe(400);
    expectNoCancellation();
    expect((await cancel(member)).status).toBe(200);
  });

  it.each([{ status: 'PENDING' }, { userId: other.id }, { classId: gymClass.id + 1 }])(
    'refuses preview and cancellation with invoice mismatch %j',
    async (override) => {
      prisma.invoice.findUniqueOrThrow.mockResolvedValue({ ...invoice, ...override });
      expect((await preview(staff)).status).toBe(422);
      expect((await cancel(staff, { reason })).status).toBe(422);
      expectNoCancellation();
    },
  );

  it('refuses an enrollment already cancelled or awaiting a course change', async () => {
    prisma.purchaseChange.count.mockResolvedValueOnce(1);
    expect((await cancel(staff, { reason })).status).toBe(409);
    prisma.classEnrollment.findUnique.mockResolvedValue({ ...enrollment, status: 'CANCELLED' });
    expect((await cancel(staff, { reason })).status).toBe(422);
    expectNoCancellation();
  });
});
