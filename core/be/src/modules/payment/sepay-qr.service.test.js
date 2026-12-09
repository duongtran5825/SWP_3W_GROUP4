import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ getValue: vi.fn() }));

vi.mock('../../config/db.js', () => ({
  Enums: {
    ReconciliationReason: { UNDERPAID: 'UNDERPAID', OVERPAID: 'OVERPAID' },
    InvoiceStatus: { PENDING: 'PENDING', PAID: 'PAID' },
    InvoiceChannel: { ONLINE: 'ONLINE', COUNTER: 'COUNTER' },
  },
}));
vi.mock('../setting/setting.service.js', () => ({ getValue: mocks.getValue }));

const { buildPaymentInstruction } = await import('./sepay-qr.service.js');

const invoice = {
  code: 'INV000012',
  amount: 450000,
  channel: 'ONLINE',
  status: 'PENDING',
  expiresAt: new Date('2099-10-13T10:00:00Z'),
};
const configure = (values) => mocks.getValue.mockImplementation(async (key) => values[key] ?? '');

describe('buildPaymentInstruction', () => {
  beforeEach(() => {
    mocks.getValue.mockReset();
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2030-01-01T12:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('dựng QR từ tài khoản cấu hình trong system_settings', async () => {
    configure({
      PAYMENT_BANK_CODE: 'ACB',
      PAYMENT_ACCOUNT_NUMBER: '0000000001',
      PAYMENT_ACCOUNT_NAME: 'LE DUC NHANH',
    });
    const result = await buildPaymentInstruction(invoice);
    const qr = new URL(result.qrUrl);
    expect(qr.searchParams.get('acc')).toBe('0000000001');
    expect(qr.searchParams.get('bank')).toBe('ACB');
    expect(qr.searchParams.get('amount')).toBe('450000');
    expect(qr.searchParams.get('des')).toBe('INV000012');
    expect(result.accountName).toBe('LE DUC NHANH');
  });

  it('trả null khi chưa cấu hình tài khoản nhận tiền', async () => {
    configure({});
    expect(await buildPaymentInstruction(invoice)).toBeNull();
  });

  it('trả null với hoá đơn tại quầy hoặc đã thanh toán', async () => {
    configure({ PAYMENT_BANK_CODE: 'ACB', PAYMENT_ACCOUNT_NUMBER: '0000000001' });
    expect(await buildPaymentInstruction({ ...invoice, channel: 'COUNTER' })).toBeNull();
    expect(await buildPaymentInstruction({ ...invoice, status: 'PAID' })).toBeNull();
  });

  it('trả null khi hoá đơn đã quá hạn dù job chưa chuyển FAILED', async () => {
    configure({ PAYMENT_BANK_CODE: 'ACB', PAYMENT_ACCOUNT_NUMBER: '0000000001' });
    const expired = { ...invoice, expiresAt: new Date(Date.now() - 1000) };
    expect(await buildPaymentInstruction(expired)).toBeNull();
  });

  it('trả null nếu hóa đơn chạm hạn trong lúc đọc cấu hình tài khoản', async () => {
    vi.setSystemTime(new Date(invoice.expiresAt.getTime() - 1));
    const settings = { PAYMENT_BANK_CODE: 'ACB', PAYMENT_ACCOUNT_NUMBER: '0000000001' };
    mocks.getValue.mockImplementation(async (key) => {
      vi.setSystemTime(invoice.expiresAt);
      return settings[key] ?? '';
    });

    expect(await buildPaymentInstruction(invoice)).toBeNull();
    expect(mocks.getValue).toHaveBeenCalled();
  });

  it('trả null khi đã nhận thừa kể cả hóa đơn vẫn chờ đối soát', async () => {
    const overpaid = { ...invoice, payments: [{ receivedAmount: invoice.amount + 1000 }] };

    expect(await buildPaymentInstruction(overpaid)).toBeNull();
    expect(mocks.getValue).not.toHaveBeenCalled();
  });

  it('số cần chuyển trừ phần đã nhận sau khi trừ tiền đã hoàn', async () => {
    configure({ PAYMENT_BANK_CODE: 'ACB', PAYMENT_ACCOUNT_NUMBER: '0000000001' });
    const partial = {
      ...invoice,
      payments: [{ receivedAmount: 200000 }],
      refunds: [{ amount: 50000 }],
    };
    const result = await buildPaymentInstruction(partial);
    expect(result.receivedAmount).toBe(150000);
    expect(result.amount).toBe(300000);
  });
});
