import { PERMISSIONS as P, SETTING_KEYS as K } from '@scms/shared';
import supertest from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../src/app.js';
import { signAccessToken } from '../src/common/utils/jwt.js';
import { prisma } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { buildPaymentInstruction } from '../src/modules/payment/sepay-qr.service.js';
import { invalidateRoleCache } from '../src/modules/permission/permission.service.js';

vi.mock('../src/config/env.js', async (importOriginal) => {
  const original = await importOriginal();
  return { ...original, env: { ...original.env, SEPAY_WEBHOOK_API_KEY: 'sepay-key-for-test' } };
});

vi.mock('../src/config/db.js', async (importOriginal) => ({
  ...(await importOriginal()),
  prisma: {
    $transaction: vi.fn(),
    systemSetting: { findMany: vi.fn(), findUnique: vi.fn(), upsert: vi.fn() },
    auditLog: { create: vi.fn() },
    rolePermission: { findMany: vi.fn() },
    user: { findUnique: vi.fn() },
  },
}));

const actor = { id: 1, roleId: 2, status: 'ACTIVE', tokenVersion: 0 };
const keys = [K.PAYMENT_BANK_CODE, K.PAYMENT_ACCOUNT_NUMBER, K.PAYMENT_ACCOUNT_NAME];
const stored = new Map();
const invoice = {
  code: 'INV000001',
  amount: 100000,
  channel: 'ONLINE',
  status: 'PENDING',
  expiresAt: new Date('2099-12-01T00:00:00Z'),
};
const account = (bankCode, accountNumber, accountName) =>
  keys.map((key, index) => ({
    key,
    value: [bankCode, accountNumber, accountName][index],
  }));
const request = (method) =>
  supertest(app)
    [method](`${env.API_PREFIX}/settings`)
    .set('Authorization', `Bearer ${signAccessToken({ sub: actor.id })}`);
const save = (items) => request('put').send({ items });

beforeEach(() => {
  vi.resetAllMocks();
  stored.clear();
  invalidateRoleCache();
  prisma.user.findUnique.mockResolvedValue(actor);
  prisma.rolePermission.findMany.mockResolvedValue(
    [P.SETTING_READ, P.SETTING_UPDATE].map((code) => ({ permission: { code } })),
  );
  prisma.$transaction.mockImplementation((work) => work(prisma));
  prisma.systemSetting.findMany.mockImplementation(async ({ where }) =>
    [...stored.values()].filter(({ key }) => !where || where.key.in.includes(key)),
  );
  prisma.systemSetting.upsert.mockImplementation(async ({ where, create, update }) => {
    const row = stored.has(where.key) ? { ...stored.get(where.key), ...update } : create;
    stored.set(where.key, row);
    return row;
  });
});

describe('S2-09: cấu hình tài khoản nhận tiền SePay', () => {
  it('displays the settings and accepts the first save even when the three keys were not seeded', async () => {
    const settings = await request('get');
    expect(settings.status).toBe(200);
    expect(settings.body.data.flatMap(({ items }) => items)).toEqual(
      keys.map((key) => expect.objectContaining({ key, value: '', type: 'STRING' })),
    );

    const items = account('ACB', '0000000001', 'SCMS TEST');
    expect((await save(items)).status).toBe(200);
    expect(stored.get(K.PAYMENT_ACCOUNT_NUMBER).value).toBe('0000000001');
    expect(prisma.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          userId: actor.id,
          meta: { before: items.map(({ key }) => ({ key, value: '' })), after: items },
        }),
      }),
    );
  });

  it('uses the newly saved account and loads all three fields in one read per QR', async () => {
    expect((await save(account('ACB', '0000000001', 'SCMS OLD'))).status).toBe(200);
    expect((await buildPaymentInstruction(invoice)).accountNumber).toBe('0000000001');
    expect((await save(account('TCB', '0000000002', 'SCMS NEW'))).status).toBe(200);
    prisma.systemSetting.findMany.mockClear();

    const instruction = await buildPaymentInstruction(invoice);
    expect(instruction).toMatchObject({
      bankCode: 'TCB',
      accountNumber: '0000000002',
      accountName: 'SCMS NEW',
    });
    const qr = new URL(instruction.qrUrl);
    expect(qr.searchParams.get('bank')).toBe('TCB');
    expect(qr.searchParams.get('acc')).toBe('0000000002');
    expect(prisma.systemSetting.findMany).toHaveBeenCalledExactlyOnceWith({
      where: { key: { in: keys } },
      select: { key: true, value: true },
    });
    expect(prisma.systemSetting.findUnique).not.toHaveBeenCalled();
  });

  it('lưu VA tĩnh BIDV có chữ và dùng nguyên mã VA trong QR', async () => {
    const va = '96247TESTVA';
    expect((await save(account('BIDV', va, 'SCMS TEST'))).status).toBe(200);
    const instruction = await buildPaymentInstruction(invoice);
    expect(instruction.accountNumber).toBe(va);
    expect(new URL(instruction.qrUrl).searchParams.get('acc')).toBe(va);
    expect((await save(account('BIDV', '96247BAD-VA', ''))).status).toBe(400);
    expect((await save(account('BIDV', '96247ABCDEFGHIJKLMNO', ''))).status).toBe(400);
  });

  it('rejects a malformed account before writing any setting in the request', async () => {
    const result = await save(account('TCB', 'not-a-number', 'SCMS TEST'));

    expect(result.status).toBe(400);
    expect(result.body.details).toEqual([
      expect.objectContaining({ field: K.PAYMENT_ACCOUNT_NUMBER }),
    ]);
    expect(prisma.$transaction).not.toHaveBeenCalled();
    expect(stored.size).toBe(0);
  });

  it('withholds the transfer instruction when a field is blank or an older stored value is invalid', async () => {
    expect((await save(account('ACB', '', ''))).status).toBe(200);
    expect(await buildPaymentInstruction(invoice)).toBeNull();
    stored.set(K.PAYMENT_ACCOUNT_NUMBER, { key: K.PAYMENT_ACCOUNT_NUMBER, value: 'invalid' });
    expect(await buildPaymentInstruction(invoice)).toBeNull();
  });

  it('denies updates to a user with read-only settings access', async () => {
    prisma.rolePermission.findMany.mockResolvedValue([{ permission: { code: P.SETTING_READ } }]);

    expect((await request('get')).status).toBe(200);
    expect((await save(account('ACB', '0000000001', 'SCMS TEST'))).status).toBe(403);
    expect(prisma.systemSetting.upsert).not.toHaveBeenCalled();
  });
});
