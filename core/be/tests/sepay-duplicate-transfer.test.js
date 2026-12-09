import supertest from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../src/app.js';
import { Enums, prisma } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { SEPAY } from '../src/constants/index.js';

vi.mock('../src/config/env.js', async (importOriginal) => {
  const original = await importOriginal();
  return { ...original, env: { ...original.env, SEPAY_WEBHOOK_API_KEY: 'sepay-key-for-test' } };
});

vi.mock('../src/config/db.js', async (importOriginal) => ({
  ...(await importOriginal()),
  prisma: {
    $transaction: vi.fn(),
    $queryRaw: vi.fn(),
    invoice: { findUnique: vi.fn(), update: vi.fn() },
    payment: { findFirst: vi.fn(), create: vi.fn() },
    paymentWebhookLog: { findUnique: vi.fn(), findMany: vi.fn(), create: vi.fn() },
    reconciliationCase: { create: vi.fn() },
    user: { findMany: vi.fn() },
    notification: { createMany: vi.fn() },
    systemSetting: { findUnique: vi.fn() },
  },
}));

const { WebhookLogStatus: LOG, ReconciliationReason: REASON } = Enums;
const invoice = {
  id: 5,
  code: 'INV000005',
  userId: 12,
  channel: Enums.InvoiceChannel.ONLINE,
  status: Enums.InvoiceStatus.PAID,
};
const operatorId = 21;
const payload = {
  code: invoice.code,
  transferType: SEPAY.TRANSFER_IN,
  transferAmount: 200000,
  referenceCode: 'BANK-5',
};
const logs = new Map();
const sendBankTransfer = (id) =>
  supertest(app)
    .post(`${env.API_PREFIX}/payments/sepay/webhook`)
    .set('Authorization', `Apikey ${env.SEPAY_WEBHOOK_API_KEY}`)
    .send({ ...payload, id });

beforeEach(() => {
  vi.resetAllMocks();
  logs.clear();
  prisma.$transaction.mockImplementation((work) => work(prisma));
  prisma.$queryRaw.mockResolvedValue([{ id: invoice.id }]);
  prisma.invoice.findUnique.mockResolvedValue(invoice);
  prisma.systemSetting.findUnique.mockResolvedValue({ value: 'INV' });
  prisma.user.findMany.mockResolvedValue([{ id: operatorId }]);
  prisma.paymentWebhookLog.findUnique.mockImplementation(async ({ where }) =>
    logs.get(where.providerTransactionId),
  );
  prisma.paymentWebhookLog.findMany.mockResolvedValue([]);
  prisma.paymentWebhookLog.create.mockImplementation(async ({ data }) => {
    const row = { id: logs.size + 1, ...data };
    logs.set(data.providerTransactionId, row);
    return row;
  });
  prisma.reconciliationCase.create.mockImplementation(async ({ data }) => ({ id: 20, ...data }));
});

describe('S2-12: chuyển lặp sau khi hóa đơn đã PAID', () => {
  it('opens one separate case per new SePay ID for the same paid invoice', async () => {
    for (const id of ['SEPAY-2', 'SEPAY-3']) {
      const response = await sendBankTransfer(id);
      expect(response.status).toBe(200);
      expect(response.body.data).toEqual({
        status: LOG.NEEDS_REVIEW,
        reason: REASON.DUPLICATE_TRANSFER,
      });
      expect(logs.get(id)).toMatchObject({ status: LOG.NEEDS_REVIEW, invoiceId: invoice.id });
      expect(prisma.reconciliationCase.create).toHaveBeenLastCalledWith({
        data: expect.objectContaining({
          invoiceId: invoice.id,
          userId: invoice.userId,
          webhookLogId: logs.get(id).id,
          amount: payload.transferAmount,
          status: Enums.ReconciliationStatus.OPEN,
          reason: REASON.DUPLICATE_TRANSFER,
        }),
      });
    }
    expect(prisma.reconciliationCase.create).toHaveBeenCalledTimes(2);
    expect(prisma.payment.create).not.toHaveBeenCalled();
    expect(prisma.invoice.update).not.toHaveBeenCalled();
    expect(prisma.notification.createMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: [
          expect.objectContaining({
            userId: operatorId,
            kind: Enums.NotificationKind.PAYMENT_REVIEW_ALERT,
            dedupeKey: `sepay:1:${operatorId}`,
          }),
        ],
      }),
    );
  });

  it('returns DUPLICATE for retries, including an ID recorded while waiting for the lock', async () => {
    await sendBankTransfer('SEPAY-2');
    const replay = await sendBankTransfer('SEPAY-2');
    expect(replay.body.data).toEqual({ status: LOG.DUPLICATE });

    prisma.paymentWebhookLog.findUnique
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ id: 7, status: LOG.NEEDS_REVIEW });
    const concurrentRetry = await sendBankTransfer('SEPAY-7');
    expect(concurrentRetry.body.data).toEqual({ status: LOG.DUPLICATE });
    expect(prisma.paymentWebhookLog.create).toHaveBeenCalledOnce();
    expect(prisma.reconciliationCase.create).toHaveBeenCalledOnce();
  });

  it('opens a case even when the paid invoice was settled at the counter', async () => {
    prisma.invoice.findUnique.mockResolvedValue({
      ...invoice,
      channel: Enums.InvoiceChannel.COUNTER,
    });
    expect((await sendBankTransfer('SEPAY-2')).body.data).toEqual({
      status: LOG.NEEDS_REVIEW,
      reason: REASON.DUPLICATE_TRANSFER,
    });
    expect(prisma.payment.create).not.toHaveBeenCalled();
  });

  it('acknowledges the first callback for a known manual payment and reviews subsequent IDs', async () => {
    prisma.payment.findFirst.mockResolvedValue({ invoiceId: invoice.id });
    const first = await sendBankTransfer('SEPAY-1');
    expect(first.body.data).toEqual({ status: LOG.DUPLICATE });
    expect(prisma.reconciliationCase.create).not.toHaveBeenCalled();

    prisma.paymentWebhookLog.findMany.mockResolvedValue([
      { payload: { referenceCode: ' BANK-5 ' } },
    ]);
    const next = await sendBankTransfer('SEPAY-2');
    expect(next.body.data).toEqual({ status: LOG.NEEDS_REVIEW, reason: REASON.DUPLICATE_TRANSFER });
    expect(prisma.reconciliationCase.create).toHaveBeenCalledOnce();
    expect(prisma.payment.create).not.toHaveBeenCalled();
  });
});
