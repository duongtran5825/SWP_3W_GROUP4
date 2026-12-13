import { PERMISSIONS, SETTING_KEYS } from '@scms/shared';
import supertest from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../src/app.js';
import { signAccessToken } from '../src/common/utils/jwt.js';
import { Enums, prisma } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { applyTransfer, PAYMENT_OUTCOME } from '../src/modules/payment/payment-apply.service.js';
import { invalidateRoleCache } from '../src/modules/permission/permission.service.js';

vi.mock('../src/config/env.js', async (importOriginal) => {
  const original = await importOriginal();
  return {
    ...original,
    env: {
      ...original.env,
      SEPAY_API_BASE_URL: `${original.env.SEPAY_API_BASE_URL.replace(/\/+$/u, '')}/`,
      SEPAY_API_TOKEN: 'sync-token-for-test',
      SEPAY_WEBHOOK_API_KEY: 'webhook-key-for-test',
    },
  };
});
vi.mock('../src/constants/index.js', async (importOriginal) => {
  const original = await importOriginal();
  return {
    ...original,
    PAYMENT_LIMITS: { ...original.PAYMENT_LIMITS, SYNC_PAGE_LIMIT: 2, SYNC_REQUEST_INTERVAL_MS: 0 },
  };
});
vi.mock('../src/config/db.js', async (importOriginal) => ({
  ...(await importOriginal()),
  prisma: {
    $transaction: vi.fn(),
    $queryRaw: vi.fn(),
    auditLog: { create: vi.fn() },
    invoice: { findUnique: vi.fn() },
    payment: { findFirst: vi.fn() },
    paymentWebhookLog: { findUnique: vi.fn(), create: vi.fn() },
    reconciliationCase: { create: vi.fn() },
    rolePermission: { findMany: vi.fn() },
    systemSetting: { findUnique: vi.fn() },
    user: { findUnique: vi.fn(), findUniqueOrThrow: vi.fn() },
  },
}));
vi.mock('../src/modules/payment/payment-apply.service.js', async (importOriginal) => ({
  ...(await importOriginal()),
  applyTransfer: vi.fn(),
}));
vi.mock('../src/modules/reconciliation/payment-notify.service.js', async (importOriginal) => ({
  ...(await importOriginal()),
  sendNotices: vi.fn(),
}));

const actor = { id: 15, roleId: 2, tokenVersion: 0, status: Enums.UserStatus.ACTIVE };
const invoice = {
  id: 10,
  code: 'INV000010',
  userId: 25,
  amount: 200000,
  channel: Enums.InvoiceChannel.ONLINE,
  status: Enums.InvoiceStatus.PENDING,
};
const account = '0012345678';
const range = { from: '2025-04-10T08:00:00+07:00', to: '2025-04-10T08:00:03+07:00' };
const transfer = (id, second, fields = {}) => ({
  id,
  account_number: account,
  transaction_date: `2025-04-10 08:00:0${second}`,
  amount_in: '200000.00',
  amount_out: '0.00',
  transaction_content: `Thanh toan ${invoice.code}`,
  reference_number: `BANK-${id}`,
  ...fields,
});
const respondWith = (transactions) => Response.json({ status: 200, error: null, transactions });
const fetchSepay = vi.fn();
const logs = new Map();
const sync = (body = range) =>
  supertest(app)
    .post(`${env.API_PREFIX}/reconciliations/sync`)
    .set('Authorization', `Bearer ${signAccessToken({ sub: actor.id })}`)
    .send(body);

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubGlobal('fetch', fetchSepay);
  logs.clear();
  invalidateRoleCache();
  prisma.user.findUnique.mockResolvedValue(actor);
  prisma.user.findUniqueOrThrow.mockResolvedValue({ status: Enums.UserStatus.ACTIVE });
  prisma.rolePermission.findMany.mockResolvedValue([
    { permission: { code: PERMISSIONS.PAYMENT_RECONCILE } },
  ]);
  prisma.systemSetting.findUnique.mockImplementation(async ({ where }) => ({
    value: where.key === SETTING_KEYS.PAYMENT_ACCOUNT_NUMBER ? account : 'INV',
  }));
  prisma.$transaction.mockImplementation((work) => work(prisma));
  prisma.$queryRaw.mockResolvedValue([{ id: invoice.id }]);
  prisma.invoice.findUnique.mockResolvedValue(invoice);
  prisma.paymentWebhookLog.findUnique.mockImplementation(async ({ where }) =>
    logs.get(where.providerTransactionId),
  );
  prisma.paymentWebhookLog.create.mockImplementation(async ({ data }) => {
    const log = { id: logs.size + 1, ...data };
    logs.set(data.providerTransactionId, log);
    return log;
  });
  applyTransfer.mockResolvedValue({ outcome: PAYMENT_OUTCOME.PAID, received: invoice.amount });
});

afterEach(() => vi.unstubAllGlobals());

describe('S3-01: đồng bộ giao dịch bị lỡ webhook', () => {
  it('recovers an older incoming transfer beyond the first page and credits it only once', async () => {
    const incoming = transfer(21, 0);
    const debits = [22, 23].map((id) =>
      transfer(id, id - 20, { amount_in: '0.00', amount_out: '5000.00' }),
    );
    const transactions = [...debits.toReversed(), incoming];
    fetchSepay.mockImplementation(async (url) => {
      const from = url.searchParams.get('transaction_date_min');
      const to = url.searchParams.get('transaction_date_max');
      const matching = transactions.filter(
        ({ transaction_date: date }) => from <= date && date <= to,
      );
      if (url.pathname.endsWith('/count'))
        return Response.json({ count_transactions: matching.length });
      return respondWith(matching.slice(0, 2));
    });

    const response = await sync();
    expect(response.body.data).toEqual({ fetched: 3, processed: { PROCESSED: 1 } });
    const [[url, options]] = fetchSepay.mock.calls;
    expect(url.href.split('?')[0]).toBe(`${env.SEPAY_API_BASE_URL}transactions/list`);
    expect(url.searchParams.get('account_number')).toBe(account);
    expect(url.searchParams.get('transaction_date_min')).toBe('2025-04-10 08:00:00');
    expect(url.searchParams.get('transaction_date_max')).toBe('2025-04-10 08:00:03');
    expect(options.headers.Authorization).toBe(`Bearer ${env.SEPAY_API_TOKEN}`);
    expect(applyTransfer).toHaveBeenCalledWith(
      prisma,
      invoice,
      expect.objectContaining({ amount: 200000, reference: 'BANK-21' }),
    );

    expect((await sync()).body.data).toEqual({ fetched: 3, processed: { DUPLICATE: 1 } });
    const webhook = await supertest(app)
      .post(`${env.API_PREFIX}/payments/sepay/webhook`)
      .set('Authorization', `Apikey ${env.SEPAY_WEBHOOK_API_KEY}`)
      .send({ id: 21, transferType: 'in', transferAmount: 200000 });
    expect(webhook.body.data).toEqual({ status: 'DUPLICATE' });
    expect(applyTransfer).toHaveBeenCalledOnce();
    expect([...logs.keys()]).toEqual(['21']);
    expect(prisma.auditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        userId: actor.id,
        meta: expect.objectContaining({
          action: 'SEPAY_SYNC',
          fetched: 3,
          processed: { PROCESSED: 1 },
        }),
      }),
    });
  });

  it('rejects missing permissions and invalid date ranges before contacting SePay', async () => {
    prisma.rolePermission.findMany.mockResolvedValueOnce([]);
    expect((await sync()).status).toBe(403);
    invalidateRoleCache();
    expect((await sync({ ...range, from: null })).status).toBe(400);
    expect((await sync({ from: range.to, to: range.from })).status).toBe(400);
    expect(fetchSepay).not.toHaveBeenCalled();
  });

  it.each([
    ['a provider error', { status: 401, error: 'Invalid token' }],
    [
      'a different bank account',
      { transactions: [transfer(21, 1, { account_number: '987654321' })] },
    ],
  ])('rejects %s without recording a successful sync', async (_scenario, body) => {
    fetchSepay.mockResolvedValue(Response.json(body));
    expect((await sync()).status).toBe(422);
    expect(prisma.auditLog.create).not.toHaveBeenCalled();
    expect(prisma.paymentWebhookLog.create).not.toHaveBeenCalled();
  });

  it('reports an incomplete response when one bank timestamp exceeds the provider limit', async () => {
    fetchSepay
      .mockResolvedValueOnce(respondWith([transfer(21, 0), transfer(22, 0)]))
      .mockResolvedValueOnce(Response.json({ count_transactions: 3 }));
    expect((await sync({ ...range, to: '2025-04-10T08:00:00.900+07:00' })).status).toBe(422);
    expect(fetchSepay.mock.calls[1][0].pathname).toMatch(/\/transactions\/count$/u);
    expect(prisma.paymentWebhookLog.create).not.toHaveBeenCalled();
  });

  it('opens a reconciliation case for funds received at or after the course payment deadline', async () => {
    prisma.invoice.findUnique.mockResolvedValue({
      ...invoice,
      kind: Enums.InvoiceKind.COURSE,
      createdAt: new Date('2025-04-10T07:50:00+07:00'),
      expiresAt: new Date('2025-04-10T08:00:01+07:00'),
    });
    prisma.reconciliationCase.create.mockImplementation(async ({ data }) => ({ id: 1, ...data }));
    fetchSepay.mockResolvedValue(respondWith([transfer(21, 1)]));
    expect((await sync()).body.data.processed).toEqual({ NEEDS_REVIEW: 1 });
    expect(prisma.reconciliationCase.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ reason: Enums.ReconciliationReason.LATE }),
    });
    expect(applyTransfer).not.toHaveBeenCalled();
  });
});
