import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SETTING_KEYS } from '@scms/shared';

const mocks = vi.hoisted(() => ({
  findInvoice: vi.fn(),
  findCollectors: vi.fn(),
  getSetting: vi.fn(),
}));

vi.mock('../../config/db.js', () => ({
  Enums: { InvoiceStatus: { PAID: 'PAID', PENDING: 'PENDING' } },
  prisma: {
    invoice: { findFirst: mocks.findInvoice },
    user: { findMany: mocks.findCollectors },
  },
}));
vi.mock('../setting/setting.service.js', () => ({
  settingService: { getValue: mocks.getSetting },
}));

const { getReceipt } = await import('./invoice.service.js');

describe('invoice receipt data', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('hides an invoice outside the caller ownership scope', async () => {
    mocks.findInvoice.mockResolvedValue(null);

    await expect(getReceipt(3, { id: 8 }, false)).rejects.toMatchObject({ statusCode: 404 });
    expect(mocks.findInvoice).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 3, userId: 8 } }),
    );
    expect(mocks.getSetting).not.toHaveBeenCalled();
  });

  it('rejects unpaid invoices before loading receipt settings', async () => {
    mocks.findInvoice.mockResolvedValue({ id: 3, status: 'PENDING' });

    await expect(getReceipt(3, { id: 8 }, false)).rejects.toMatchObject({ statusCode: 422 });
    expect(mocks.getSetting).not.toHaveBeenCalled();
  });

  it('uses the invoice amount, saved center settings, and payment collector data', async () => {
    const invoice = {
      id: 3,
      userId: 8,
      status: 'PAID',
      amount: 500000,
      planName: 'Gói tập',
      payments: [{ id: 2, actorId: 11, receivedAmount: 500000 }],
    };
    mocks.findInvoice.mockResolvedValue(invoice);
    mocks.findCollectors.mockResolvedValue([{ id: 11, fullName: 'Nhân viên' }]);
    mocks.getSetting.mockImplementation((key) => {
      const values = {
        [SETTING_KEYS.CENTER_NAME]: 'Trung tâm',
        [SETTING_KEYS.CENTER_ADDRESS]: 'Địa chỉ',
        [SETTING_KEYS.CENTER_PHONE]: '0900000000',
        [SETTING_KEYS.CURRENCY]: 'VND',
      };
      return values[key];
    });

    const receipt = await getReceipt(3, { id: 8 }, false);

    expect(receipt.invoice.amount).toBe(500000);
    expect(receipt.invoice.payments[0].actor.fullName).toBe('Nhân viên');
    expect(receipt.center).toEqual({
      name: 'Trung tâm',
      address: 'Địa chỉ',
      phone: '0900000000',
    });
    expect(receipt.currency).toBe('VND');
  });

  it('allows global export permission to query an invoice without owner filtering', async () => {
    mocks.findInvoice.mockResolvedValue({
      id: 3,
      status: 'PENDING',
      payments: [],
    });

    await expect(getReceipt(3, { id: 8 }, true)).rejects.toMatchObject({ statusCode: 422 });
    expect(mocks.findInvoice).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 3 } }),
    );
  });
});
