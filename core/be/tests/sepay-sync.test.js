import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { extractInvoiceCode } from '../src/modules/payment/sepay-webhook.service.js';
import { checkCourseTransfer } from '../src/modules/payment/sepay-course-policy.service.js';
import { matchesSepayAccount } from '../src/modules/payment/sepay-bank.js';
import { prisma } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { syncFromSepay } from '../src/modules/reconciliation/sepay-sync.service.js';

vi.mock('../src/config/env.js', async (original) => {
  const actual = await original();
  return {
    ...actual,
    env: {
      ...actual.env,
      SEPAY_API_TOKEN: 'test-only',
      SEPAY_BIDV_PARENT_ACCOUNT: '0000000001',
      SEPAY_API_BASE_URL: new URL('/userapi/', actual.env.SEPAY_API_BASE_URL).href,
    },
  };
});

vi.mock('../src/config/db.js', async (original) => ({
  ...(await original()),
  prisma: {
    systemSetting: { findMany: vi.fn() },
    auditLog: { create: vi.fn() },
    paymentWebhookLog: { findUnique: vi.fn() },
  },
}));

const range = { from: new Date('2030-01-01T03:00:00Z'), to: new Date('2030-01-01T04:00:00Z') };
const sync = () => syncFromSepay(range, { id: 1 });
const item = {
  id: '123',
  account_number: '0000000001',
  bank_brand_name: 'Vietcombank',
  transaction_date: '2030-01-01 10:05:00',
  amount_in: '200000.00',
  amount_out: '0.00',
  transaction_content: 'INV000012',
  reference_number: 'TEST-123',
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubGlobal('fetch', vi.fn());
  prisma.systemSetting.findMany.mockResolvedValue([
    { key: 'PAYMENT_BANK_CODE', value: 'VCB' },
    { key: 'PAYMENT_ACCOUNT_NUMBER', value: item.account_number },
  ]);
});
afterEach(() => vi.unstubAllGlobals());

describe('Đối chiếu SePay', () => {
  it('khớp BIN và tên ngân hàng mà không bỏ số 0 đầu tài khoản', async () => {
    const payload = { gateway: 'Vietcombank', accountNumber: item.account_number };
    expect(await matchesSepayAccount(payload)).toBe(true);
    expect(await matchesSepayAccount({ ...payload, gateway: '970436' })).toBe(true);
    expect(await matchesSepayAccount({ ...payload, accountNumber: '1' })).toBe(false);
  });
  it('khôi phục tiền tố khi VietQR bỏ dấu gạch và từ chối hai mã khác nhau', () => {
    const sample = { code: 'GY-M_000012', content: 'FT gym000012' };
    expect(extractInvoiceCode(sample, 'GY-M_')).toBe(sample.code);
    expect(extractInvoiceCode({ content: sample.content }, 'GY-M_')).toBe(sample.code);
    expect(extractInvoiceCode({ ...sample, content: 'GYM000013' }, 'GY-M_')).toBeNull();
  });
  it('chặn membership quá hạn ngay trước khi job chạy và từ chối timestamp sai', async () => {
    const invoice = { kind: 'MEMBERSHIP', createdAt: new Date(0), expiresAt: new Date(1) };
    const expired = await checkCourseTransfer({}, invoice, {});
    expect(expired.rejection.reason).toBe('LATE');
    const invalid = await checkCourseTransfer(
      {},
      { ...invoice, expiresAt: new Date('2099-01-01') },
      { transactionDate: 'bad' },
    );
    expect(invalid.rejection.reason).toBe('LATE');
  });
});

describe('Đồng bộ giao dịch SePay v1', () => {
  it('BIDV VA: chỉ nhận đúng ngân hàng, tài khoản chính và subAccount', async () => {
    const va = '96247TESTVA';
    prisma.systemSetting.findMany.mockResolvedValue([
      { key: 'PAYMENT_BANK_CODE', value: 'BIDV' },
      { key: 'PAYMENT_ACCOUNT_NUMBER', value: va },
    ]);
    const payload = { gateway: 'BIDV', accountNumber: item.account_number, subAccount: va };
    expect(await matchesSepayAccount(payload)).toBe(true);
    for (const change of [
      { accountNumber: '999999' },
      { subAccount: '' },
      { subAccount: '96247OTHER' },
      { gateway: 'ACB' },
    ]) {
      expect(await matchesSepayAccount({ ...payload, ...change })).toBe(false);
    }
    const row = { ...item, bank_brand_name: 'BIDV', sub_account: va };
    fetch.mockResolvedValue(
      Response.json({
        status: 200,
        transactions: [row, { ...row, id: '999', sub_account: '96247OTHER' }],
      }),
    );
    prisma.paymentWebhookLog.findUnique.mockResolvedValue({ id: 42 });
    expect(await sync()).toEqual({ fetched: 1, processed: { DUPLICATE: 1 } });
    expect(fetch.mock.calls[0][0].searchParams.get('account_number')).toBe(item.account_number);
    expect(prisma.paymentWebhookLog.findUnique).toHaveBeenCalledExactlyOnceWith({
      where: { providerTransactionId: item.id },
    });
  });
  it('lọc theo tài khoản và giờ Việt Nam, dùng ID chung với webhook', async () => {
    fetch.mockResolvedValue(
      Response.json({
        status: 200,
        error: null,
        messages: { success: true },
        transactions: [item, { ...item, id: '456', amount_in: '0.00', amount_out: '1.00' }],
      }),
    );
    prisma.paymentWebhookLog.findUnique.mockResolvedValue({ id: 10 });
    expect(await sync()).toEqual({ fetched: 2, processed: { DUPLICATE: 1 } });
    const [url, options] = fetch.mock.calls[0];
    expect(url.pathname).toBe('/userapi/transactions/list');
    expect(url.searchParams.get('account_number')).toBe(item.account_number);
    expect(url.searchParams.get('transaction_date_min')).toBe('2030-01-01 10:00:00');
    expect(url.searchParams.get('transaction_date_max')).toBe('2030-01-01 11:00:00');
    expect(options.headers.Authorization).toBe(`Bearer ${env.SEPAY_API_TOKEN}`);
    expect(prisma.paymentWebhookLog.findUnique).toHaveBeenCalledExactlyOnceWith({
      where: { providerTransactionId: item.id },
    });
  });
  it.each([
    null,
    { status: 200, error: 'invalid', transactions: [] },
    { status: 200, transactions: [{ ...item, id: null }] },
    { status: 200, transactions: [{ ...item, amount_in: '200000.50' }] },
  ])('không báo thành công khi HTTP 200 nhưng dữ liệu lỗi %o', async (body) => {
    fetch.mockResolvedValue(body ? Response.json(body) : new Response(''));
    await expect(sync()).rejects.toMatchObject({ statusCode: 422 });
    expect(prisma.auditLog.create).not.toHaveBeenCalled();
    expect(prisma.paymentWebhookLog.findUnique).not.toHaveBeenCalled();
  });
  it('không yêu cầu toàn bộ giao dịch nếu thiếu tài khoản', async () => {
    prisma.systemSetting.findMany.mockResolvedValue([]);
    await expect(sync()).rejects.toMatchObject({ statusCode: 503 });
    expect(fetch).not.toHaveBeenCalled();
  });
});
