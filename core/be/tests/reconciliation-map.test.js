import { PERMISSIONS } from '@scms/shared';
import supertest from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../src/app.js';
import { signAccessToken } from '../src/common/utils/jwt.js';
import { Enums, prisma } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { SEPAY } from '../src/constants/index.js';
import { reserveCourseWithDb } from '../src/modules/course-order/course-order.service.js';
import { applyTransfer, PAYMENT_OUTCOME } from '../src/modules/payment/payment-apply.service.js';
import { invalidateRoleCache } from '../src/modules/permission/permission.service.js';

vi.mock('../src/config/db.js', async (importOriginal) => ({
  ...(await importOriginal()),
  prisma: {
    $transaction: vi.fn(),
    $queryRaw: vi.fn(),
    auditLog: { create: vi.fn() },
    invoice: { findUnique: vi.fn() },
    payment: { findFirst: vi.fn() },
    paymentWebhookLog: { update: vi.fn() },
    reconciliationCase: { findUnique: vi.fn(), update: vi.fn() },
    refund: { count: vi.fn() },
    rolePermission: { findMany: vi.fn() },
    user: { findFirst: vi.fn(), findUnique: vi.fn() },
  },
}));
vi.mock('../src/modules/payment/payment-apply.service.js', async (importOriginal) => ({
  ...(await importOriginal()),
  applyTransfer: vi.fn(),
}));
vi.mock('../src/modules/course-order/course-order.service.js', async (importOriginal) => ({
  ...(await importOriginal()),
  reserveCourseWithDb: vi.fn(),
}));
vi.mock('../src/modules/reconciliation/payment-notify.service.js', async (importOriginal) => ({
  ...(await importOriginal()),
  sendNotices: vi.fn(),
}));

const actor = { id: 3, roleId: 2, status: Enums.UserStatus.ACTIVE, tokenVersion: 0 };
const invoice = {
  id: 10,
  code: 'INV000010',
  classId: 20,
  userId: 40,
  amount: 100000,
  channel: Enums.InvoiceChannel.ONLINE,
  status: Enums.InvoiceStatus.PENDING,
};
const log = {
  id: 25,
  providerTransactionId: 'sepay-25',
  payload: { referenceCode: '  BANK-25  ' },
  status: Enums.WebhookLogStatus.NEEDS_REVIEW,
  transferType: SEPAY.TRANSFER_IN,
  transferAmount: invoice.amount,
};
const kase = {
  id: 30,
  reason: Enums.ReconciliationReason.NO_MATCH,
  status: Enums.ReconciliationStatus.OPEN,
  webhookLogId: log.id,
  webhookLog: log,
};
const map = (body = { invoiceId: invoice.id }) =>
  supertest(app)
    .post(`${env.API_PREFIX}/reconciliations/${kase.id}/map`)
    .set('Authorization', `Bearer ${signAccessToken({ sub: actor.id })}`)
    .send(body);

beforeEach(() => {
  vi.resetAllMocks();
  invalidateRoleCache();
  prisma.$transaction.mockImplementation((work) => work(prisma));
  prisma.$queryRaw.mockResolvedValue([{ id: invoice.id }]);
  prisma.user.findUnique.mockResolvedValue(actor);
  prisma.user.findFirst.mockResolvedValue({ id: invoice.userId });
  prisma.rolePermission.findMany.mockResolvedValue([
    { permission: { code: PERMISSIONS.PAYMENT_RECONCILE } },
  ]);
  prisma.reconciliationCase.findUnique.mockResolvedValue(kase);
  prisma.reconciliationCase.update.mockImplementation(async ({ data }) => ({
    id: kase.id,
    ...data,
  }));
  prisma.refund.count.mockResolvedValue(0);
  prisma.payment.findFirst.mockResolvedValue(null);
  prisma.invoice.findUnique.mockResolvedValue(invoice);
  reserveCourseWithDb.mockResolvedValue(invoice);
  applyTransfer.mockResolvedValue({ outcome: PAYMENT_OUTCOME.PAID, missing: 0 });
});

describe('S2-11: gán giao dịch sai mã', () => {
  it('uses the incoming bank log and links a matched case to the chosen online invoice', async () => {
    const result = await map();

    expect(result.status).toBe(200);
    expect(applyTransfer).toHaveBeenCalledWith(
      prisma,
      invoice,
      expect.objectContaining({
        amount: log.transferAmount,
        reference: 'BANK-25',
        actorId: actor.id,
      }),
    );
    expect(result.body.data).toMatchObject({
      status: Enums.ReconciliationStatus.MATCHED,
      outcome: PAYMENT_OUTCOME.PAID,
      invoiceId: invoice.id,
    });
    expect(prisma.paymentWebhookLog.update).toHaveBeenCalledWith({
      where: { id: log.id },
      data: expect.objectContaining({ status: Enums.WebhookLogStatus.RESOLVED }),
    });
    expect(prisma.auditLog.create).toHaveBeenCalledTimes(1);
  });

  it('uses the course booking policy for a member and course and rejects mixed targets', async () => {
    const choice = { memberId: invoice.userId, classId: invoice.classId };
    expect((await map({ ...choice, invoiceId: invoice.id })).status).toBe(400);
    expect((await map(choice)).status).toBe(200);
    expect(reserveCourseWithDb).toHaveBeenCalledExactlyOnceWith(
      prisma,
      {
        ...choice,
        channel: Enums.InvoiceChannel.ONLINE,
      },
      actor,
    );
  });

  it('blocks a bank reference already recorded before reserving a course seat', async () => {
    prisma.payment.findFirst.mockResolvedValue({ id: 11 });

    expect((await map({ memberId: invoice.userId, classId: invoice.classId })).status).toBe(409);
    expect(prisma.payment.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ reference: 'BANK-25' }),
      }),
    );
    expect(reserveCourseWithDb).not.toHaveBeenCalled();
    expect(applyTransfer).not.toHaveBeenCalled();
  });

  it.each([
    { state: 'counter invoice', patch: { channel: Enums.InvoiceChannel.COUNTER } },
    { state: 'failed course invoice', patch: { status: Enums.InvoiceStatus.FAILED } },
  ])('refuses a $state', async ({ patch }) => {
    prisma.invoice.findUnique.mockResolvedValue({ ...invoice, ...patch });
    expect((await map()).status).toBe(409);
    expect(applyTransfer).not.toHaveBeenCalled();
  });

  it('refuses an invoice whose owner is not an active member', async () => {
    prisma.user.findFirst.mockResolvedValue(null);
    expect((await map()).status).toBe(422);
    expect(prisma.user.findFirst).toHaveBeenCalledWith({
      where: { id: invoice.userId, role: { isDefault: true }, status: Enums.UserStatus.ACTIVE },
      select: { id: true },
    });
    expect(applyTransfer).not.toHaveBeenCalled();
  });

  it('refuses an incoming case that has a refund request', async () => {
    prisma.refund.count.mockResolvedValue(1);
    expect((await map()).status).toBe(409);
    expect(applyTransfer).not.toHaveBeenCalled();
  });

  it('requires a positive incoming transfer and an authorized operator', async () => {
    prisma.reconciliationCase.findUnique.mockResolvedValue({
      ...kase,
      webhookLog: { ...log, transferAmount: 0 },
    });
    expect((await map()).status).toBe(422);
    invalidateRoleCache();
    prisma.rolePermission.findMany.mockResolvedValue([]);
    expect((await map()).status).toBe(403);
    expect(applyTransfer).not.toHaveBeenCalled();
  });
});
