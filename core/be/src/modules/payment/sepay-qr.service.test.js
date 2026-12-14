import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ getSepayReceivingAccount: vi.fn() }));

vi.mock('../../config/env.js', async (importOriginal) => {
  const original = await importOriginal();
  return { ...original, env: { ...original.env, SEPAY_WEBHOOK_API_KEY: 'sepay-key-for-test' } };
});

vi.mock('../../config/db.js', () => ({
  Enums: {
    ReconciliationReason: { UNDERPAID: 'UNDERPAID', OVERPAID: 'OVERPAID' },
    InvoiceStatus: { PENDING: 'PENDING', PAID: 'PAID' },
    InvoiceChannel: { ONLINE: 'ONLINE', COUNTER: 'COUNTER' },
  },
}));
vi.mock('../setting/setting.service.js', () => mocks);

const { buildPaymentInstruction } = await import('./sepay-qr.service.js');

const invoice = {
  code: 'INV000012',
  amount: 450000,
  channel: 'ONLINE',
  status: 'PENDING',
  expiresAt: new Date('2099-10-13T10:00:00Z'),
};
const configure = (values) => mocks.getSepayReceivingAccount.mockResolvedValue(values);

describe('buildPaymentInstruction', () => {
  beforeEach(() => {
    mocks.getSepayReceivingAccount.mockReset();
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2030-01-01T12:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('dựng QR từ tài khoản cấu hình trong system_settings', async () => {
    configure({
      bankCode: 'ACB',
      accountNumber: '0000000001',
      accountName: 'SCMS TEST',
    });
    const result = await buildPaymentInstruction(invoice);
    const qr = new URL(result.qrUrl);
    expect(qr.searchParams.get('acc')).toBe('0000000001');
    expect(qr.searchParams.get('bank')).toBe('ACB');
    expect(qr.searchParams.get('amount')).toBe('450000');
    expect(qr.searchParams.get('des')).toBe('INV000012');
    expect(result.accountName).toBe('SCMS TEST');
    expect(mocks.getSepayReceivingAccount).toHaveBeenCalledOnce();
  });

  it('QR và nội dung hiển thị cùng loại bỏ dấu gạch trong tiền tố', async () => {
    configure({ bankCode: 'VCB', accountNumber: '0000000001' });
    const result = await buildPaymentInstruction({ ...invoice, code: 'GY-M_000012' });
    expect(result.content).toBe('GYM000012');
    expect(new URL(result.qrUrl).searchParams.get('des')).toBe(result.content);
  });

  it('trả null khi chưa cấu hình tài khoản nhận tiền', async () => {
    configure({});
    expect(await buildPaymentInstruction(invoice)).toBeNull();
  });

  it('trả null với hoá đơn tại quầy hoặc đã thanh toán', async () => {
    configure({ bankCode: 'ACB', accountNumber: '0000000001' });
    expect(await buildPaymentInstruction({ ...invoice, channel: 'COUNTER' })).toBeNull();
    expect(await buildPaymentInstruction({ ...invoice, status: 'PAID' })).toBeNull();
  });

  it('trả null khi hoá đơn đã quá hạn dù job chưa chuyển FAILED', async () => {
    configure({ bankCode: 'ACB', accountNumber: '0000000001' });
    const expired = { ...invoice, expiresAt: new Date(Date.now() - 1000) };
    expect(await buildPaymentInstruction(expired)).toBeNull();
  });

  it('trả null nếu hóa đơn chạm hạn trong lúc đọc cấu hình tài khoản', async () => {
    vi.setSystemTime(new Date(invoice.expiresAt.getTime() - 1));
    const settings = { bankCode: 'ACB', accountNumber: '0000000001' };
    mocks.getSepayReceivingAccount.mockImplementation(async () => {
      vi.setSystemTime(invoice.expiresAt);
      return settings;
    });

    expect(await buildPaymentInstruction(invoice)).toBeNull();
    expect(mocks.getSepayReceivingAccount).toHaveBeenCalledOnce();
  });

  it('trả null khi đã nhận thừa kể cả hóa đơn vẫn chờ đối soát', async () => {
    const overpaid = { ...invoice, payments: [{ receivedAmount: invoice.amount + 1000 }] };

    expect(await buildPaymentInstruction(overpaid)).toBeNull();
    expect(mocks.getSepayReceivingAccount).not.toHaveBeenCalled();
  });

  it('số cần chuyển trừ phần đã nhận sau khi trừ tiền đã hoàn', async () => {
    configure({ bankCode: 'ACB', accountNumber: '0000000001' });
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
