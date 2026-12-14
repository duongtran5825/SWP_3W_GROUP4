import { PERMISSIONS as P, SETTING_KEYS as K } from '@scms/shared';
import { receivingSettings, recipient } from './helpers/sepay.js';
import supertest from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../src/app.js';
import { signAccessToken } from '../src/common/utils/jwt.js';
import { prisma } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { invalidateRoleCache } from '../src/modules/permission/permission.service.js';

vi.mock('../src/config/env.js', async (importOriginal) => {
  const original = await importOriginal();
  return { ...original, env: { ...original.env, SEPAY_WEBHOOK_API_KEY: 'sepay-key-for-test' } };
});
vi.mock('../src/config/db.js', async (importOriginal) => ({
  ...(await importOriginal()),
  prisma: {
    $transaction: vi.fn(),
    $queryRaw: vi.fn(),
    user: { findUnique: vi.fn() },
    rolePermission: { findMany: vi.fn() },
    invoice: { findUnique: vi.fn(), update: vi.fn() },
    classEnrollment: {
      findFirst: vi.fn(),
      findMany: vi.fn(async () => []),
      count: vi.fn(async () => 0),
      updateMany: vi.fn(),
      update: vi.fn(),
    },
    classWaitlist: { count: vi.fn(async () => 0) },
    payment: { findFirst: vi.fn(), create: vi.fn(), aggregate: vi.fn() },
    refund: {
      count: vi.fn(async () => 0),
      aggregate: vi.fn(async () => ({ _sum: { amount: null } })),
    },
    reconciliationCase: {
      findUnique: vi.fn(),
      findMany: vi.fn(async () => []),
      update: vi.fn(),
      create: vi.fn(),
    },
    paymentWebhookLog: { findFirst: vi.fn(), findUnique: vi.fn(), create: vi.fn() },
    notification: { createMany: vi.fn(async () => ({ count: 1 })) },
    auditLog: { create: vi.fn() },
    systemSetting: { findUnique: vi.fn(), findMany: vi.fn() },
  },
}));

const staff = { id: 2, roleId: 1, status: 'ACTIVE', tokenVersion: 0 };
const invoice = {
  id: 3,
  userId: 4,
  classId: 5,
  kind: 'COURSE',
  status: 'PENDING',
  channel: 'ONLINE',
  code: 'INV000003',
  amount: 300000,
  expiresAt: new Date('2030-01-01T12:30:00Z'),
};
const kase = {
  id: 6,
  userId: invoice.userId,
  invoiceId: invoice.id,
  reason: 'MEMBER_CLAIM',
  status: 'OPEN',
  _count: { contacts: 1 },
};
const firstTransfer = { amount: 100000, reference: 'TEST-BANK-REF-1' };
const confirm = (body = firstTransfer) =>
  supertest(app)
    .post(`${env.API_PREFIX}/reconciliations/${kase.id}/confirm`)
    .set('Authorization', `Bearer ${signAccessToken({ sub: staff.id })}`)
    .send(body);

const recordedPayments = () => prisma.payment.create.mock.calls.map(([{ data }]) => data);

beforeEach(() => {
  vi.resetAllMocks();
  prisma.systemSetting.findMany.mockResolvedValue(receivingSettings);
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2030-01-01T12:00:00Z'));
  invalidateRoleCache();
  prisma.$transaction.mockImplementation((work) => work(prisma));
  prisma.$queryRaw.mockResolvedValue([{ id: invoice.id }]);
  prisma.user.findUnique.mockResolvedValue(staff);
  prisma.rolePermission.findMany.mockResolvedValue([{ permission: { code: P.PAYMENT_RECONCILE } }]);
  prisma.invoice.findUnique.mockResolvedValue(invoice);
  prisma.reconciliationCase.findUnique.mockResolvedValue(kase);
  prisma.reconciliationCase.update.mockImplementation(async ({ data }) => ({ ...kase, ...data }));
  prisma.payment.create.mockResolvedValue({ id: 7 });
  prisma.payment.aggregate.mockImplementation(async () => ({
    _sum: {
      receivedAmount: recordedPayments().reduce((total, row) => total + row.receivedAmount, 0),
    },
  }));
  prisma.payment.findFirst.mockImplementation(async ({ where }) =>
    recordedPayments().find((row) => row.reference === where.reference),
  );
  prisma.classEnrollment.findFirst.mockResolvedValue({
    id: 8,
    gymClass: {
      id: invoice.classId,
      capacity: 5,
      status: 'OPEN',
      _count: { enrollments: 0 },
      sessions: [{ status: 'SCHEDULED', startAt: new Date('2030-01-02T12:00:00Z') }],
    },
  });
  prisma.classEnrollment.update.mockResolvedValue({ id: 8 });
  prisma.paymentWebhookLog.create.mockImplementation(async ({ data }) => ({ ...data, id: 9 }));
  prisma.systemSetting.findUnique.mockImplementation(async ({ where }) =>
    where.key === K.INVOICE_CODE_PREFIX ? { value: 'INV' } : null,
  );
});
afterEach(() => vi.useRealTimers());

describe('S2-06: manual confirmation of a bank transfer', () => {
  it('records a partial transfer once, then accepts a different reference to complete payment', async () => {
    const partial = await confirm();
    expect(partial.status).toBe(200);
    expect(partial.body.data).toMatchObject({
      outcome: 'UNDERPAID',
      missing: 200000,
      status: 'WAITING_TOPUP',
    });
    prisma.reconciliationCase.findUnique.mockResolvedValue({ ...kase, ...partial.body.data });

    expect((await confirm()).status).toBe(409);
    expect(prisma.payment.create).toHaveBeenCalledOnce();

    const paid = await confirm({ amount: 200000, reference: 'TEST-BANK-REF-2' });
    expect(paid.status).toBe(200);
    expect(paid.body.data).toMatchObject({ outcome: 'PAID', missing: 0, status: 'MATCHED' });
    const [firstPayment, finalPayment] = recordedPayments();
    expect(firstPayment).toMatchObject({
      invoiceId: invoice.id,
      actorId: staff.id,
      provider: 'MANUAL',
      receivedAmount: firstTransfer.amount,
      reference: firstTransfer.reference,
    });
    expect(finalPayment).toMatchObject({ receivedAmount: 200000, reference: 'TEST-BANK-REF-2' });
    expect(prisma.invoice.update.mock.lastCall[0].data.status).toBe('PAID');
    expect(prisma.classEnrollment.update.mock.lastCall[0].data.status).toBe('BOOKED');
  });

  it('rejects a reference from an already received webhook before allocating any payment', async () => {
    prisma.paymentWebhookLog.findFirst.mockResolvedValue({ id: 10 });

    expect((await confirm()).status).toBe(409);
    expect(prisma.paymentWebhookLog.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          transferType: 'in',
          payload: { path: '$.referenceCode', equals: firstTransfer.reference },
        },
      }),
    );
    expect(prisma.payment.create).not.toHaveBeenCalled();
  });

  it('logs a late webhook matching the manual payment without crediting it again', async () => {
    expect((await confirm()).status).toBe(200);

    const response = await supertest(app)
      .post(`${env.API_PREFIX}/payments/sepay/webhook`)
      .set('Authorization', `Apikey ${env.SEPAY_WEBHOOK_API_KEY}`)
      .send({
        id: 'TEST-SEPAY-ID-1',
        ...recipient,
        transferType: 'in',
        transferAmount: firstTransfer.amount,
        code: invoice.code,
        referenceCode: firstTransfer.reference,
      });

    expect(response).toMatchObject({ status: 200, body: { data: { status: 'DUPLICATE' } } });
    expect(prisma.payment.create).toHaveBeenCalledOnce();
    expect(prisma.paymentWebhookLog.create.mock.lastCall[0].data).toMatchObject({
      providerTransactionId: 'TEST-SEPAY-ID-1',
      invoiceId: invoice.id,
      status: 'DUPLICATE',
    });
    expect(prisma.reconciliationCase.create).not.toHaveBeenCalled();
  });

  it('refuses a claim without contact and a case already waiting for refund', async () => {
    prisma.reconciliationCase.findUnique.mockResolvedValueOnce({
      ...kase,
      _count: { contacts: 0 },
    });
    prisma.reconciliationCase.findUnique.mockResolvedValueOnce({
      ...kase,
      status: 'REFUND_PENDING',
    });

    expect((await confirm()).status).toBe(422);
    expect((await confirm()).status).toBe(409);
    expect(prisma.payment.create).not.toHaveBeenCalled();
  });

  it('requires the reconciliation permission and a nonblank bank reference', async () => {
    expect((await confirm({ ...firstTransfer, reference: '   ' })).status).toBe(400);
    invalidateRoleCache();
    prisma.rolePermission.findMany.mockResolvedValue([
      { permission: { code: P.PAYMENT_RECORD_CASH } },
    ]);
    expect((await confirm()).status).toBe(403);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });
});
