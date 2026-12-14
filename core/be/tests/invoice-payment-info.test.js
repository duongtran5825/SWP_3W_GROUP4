import { PERMISSIONS as P, SETTING_KEYS as K } from '@scms/shared';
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
    invoice: { findFirst: vi.fn() },
    classEnrollment: {
      findFirst: vi.fn(),
      findMany: vi.fn(async () => []),
      count: vi.fn(async () => 0),
    },
    classWaitlist: { count: vi.fn(async () => 0) },
    purchaseChange: { findFirst: vi.fn(async () => null) },
    systemSetting: { findUnique: vi.fn(), findMany: vi.fn() },
    user: { findUnique: vi.fn(), findMany: vi.fn(async () => []) },
    rolePermission: { findMany: vi.fn() },
  },
}));

const member = { id: 2, status: 'ACTIVE', roleId: 1, tokenVersion: 0 };
const invoice = {
  id: 3,
  userId: member.id,
  classId: 4,
  code: 'INV000003',
  status: 'PENDING',
  kind: 'COURSE',
  channel: 'ONLINE',
  amount: 300000,
  expiresAt: new Date('2030-01-01T12:05:00Z'),
  payments: [{ receivedAmount: 100000 }],
};
const session = {
  id: 5,
  status: 'SCHEDULED',
  startAt: new Date('2030-01-02T12:00:00Z'),
  endAt: new Date('2030-01-02T13:00:00Z'),
};
const hold = {
  id: 6,
  gymClass: {
    id: invoice.classId,
    status: 'OPEN',
    sessions: [session],
    capacity: 3,
    _count: { enrollments: 0 },
  },
};
const settingValues = {
  [K.PAYMENT_BANK_CODE]: 'ACB',
  [K.PAYMENT_ACCOUNT_NUMBER]: '0000000001',
  [K.PAYMENT_WEBHOOK_GRACE_SECONDS]: '120',
};

const readInvoice = () =>
  supertest(app)
    .get(`${env.API_PREFIX}/invoices/${invoice.id}`)
    .set('Authorization', `Bearer ${signAccessToken({ sub: member.id })}`);

beforeEach(() => {
  vi.resetAllMocks();
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2030-01-01T12:00:00Z'));
  invalidateRoleCache();
  prisma.user.findUnique.mockResolvedValue(member);
  prisma.rolePermission.findMany.mockResolvedValue([{ permission: { code: P.INVOICE_READ_OWN } }]);
  prisma.invoice.findFirst.mockResolvedValue(invoice);
  prisma.classEnrollment.findFirst.mockResolvedValue(hold);
  prisma.systemSetting.findUnique.mockImplementation(async ({ where }) => ({
    value: settingValues[where.key],
  }));
  prisma.systemSetting.findMany.mockImplementation(async ({ where }) =>
    where.key.in
      .filter((key) => key in settingValues)
      .map((key) => ({ key, value: settingValues[key] })),
  );
});
afterEach(() => vi.useRealTimers());

describe('S2-05: QR and tracking in the invoice details', () => {
  it('returns a SePay QR for the outstanding amount on a valid online hold', async () => {
    const response = await readInvoice();

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({
      status: 'PENDING',
      paymentDeadline: invoice.expiresAt.toISOString(),
      holdReleaseAt: '2030-01-01T12:07:00.000Z',
      receivedAmount: 100000,
      paymentBlockReason: null,
      paymentInstruction: { amount: 200000, content: invoice.code },
    });
    const qr = new URL(response.body.data.paymentInstruction.qrUrl);
    expect(qr.searchParams.get('amount')).toBe('200000');
    expect(qr.searchParams.get('des')).toBe(invoice.code);
  });

  it('keeps the status visible while withholding QR when the linked hold is gone', async () => {
    prisma.classEnrollment.findFirst.mockResolvedValue(null);

    const response = await readInvoice();

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({
      status: 'PENDING',
      paymentInstruction: null,
      paymentBlockReason: expect.stringContaining('Chỗ giữ'),
      scheduleConflict: null,
    });
    expect(prisma.classEnrollment.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          invoiceId: invoice.id,
          classId: invoice.classId,
          memberId: member.id,
          status: 'PENDING_PAYMENT',
        },
      }),
    );
  });

  it('keeps schedule conflict details and withholds QR for a clashing course', async () => {
    prisma.classEnrollment.findMany.mockResolvedValue([
      { classId: 7, gymClass: { sessions: [{ ...session, id: 8 }] } },
    ]);

    const response = await readInvoice();

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({
      paymentInstruction: null,
      paymentBlockReason: expect.stringContaining('trùng'),
      scheduleConflict: { sessionId: session.id, conflictingClassId: 7, conflictingSessionId: 8 },
    });
  });

  it('withholds QR for an adjustment after its course change is no longer pending', async () => {
    prisma.invoice.findFirst.mockResolvedValue({ ...invoice, kind: 'ADJUSTMENT' });

    const response = await readInvoice();

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({
      paymentInstruction: null,
      paymentBlockReason: expect.stringContaining('yêu cầu đổi khóa không còn hiệu lực'),
    });
  });

  it('hides QR at the payment deadline while returning the webhook grace period', async () => {
    vi.setSystemTime(invoice.expiresAt);

    const response = await readInvoice();

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({
      status: 'PENDING',
      paymentInstruction: null,
      paymentDeadline: invoice.expiresAt.toISOString(),
      holdReleaseAt: '2030-01-01T12:07:00.000Z',
    });
  });

  it('reports the paid status without QR or pending hold checks', async () => {
    prisma.invoice.findFirst.mockResolvedValue({ ...invoice, status: 'PAID' });

    const response = await readInvoice();

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({ status: 'PAID', paymentInstruction: null });
    expect(prisma.classEnrollment.findFirst).not.toHaveBeenCalled();
  });
});
