import { describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ getReceipt: vi.fn() }));

vi.mock('../../config/db.js', () => ({
  Enums: {
    PaymentProvider: { COUNTER: 'COUNTER', MANUAL: 'MANUAL', SEPAY: 'SEPAY' },
  },
}));
vi.mock('./invoice.service.js', () => ({
  getReceipt: mocks.getReceipt,
  purchaseLabel: (invoice) => invoice.planName,
  purchaseTerm: () => '30 ngày',
}));

const { createReceiptPdf } = await import('./invoice-pdf.service.js');

describe('invoice PDF receipt', () => {
  it('renders a PDF from the authorized paid invoice receipt data', async () => {
    mocks.getReceipt.mockResolvedValue({
      invoice: {
        code: 'INV-123',
        user: { fullName: 'Nguyễn Văn A' },
        planName: 'Gói tập',
        paidAt: new Date('2026-12-01T04:00:00.000Z'),
        amount: 500000,
        payments: [
          {
            provider: 'COUNTER',
            receivedAmount: 500000,
            paidAt: new Date('2026-12-01T04:00:00.000Z'),
            reference: 'INV-123',
            actor: { fullName: 'Nhân viên' },
          },
        ],
      },
      center: { name: 'Trung tâm', address: 'Địa chỉ', phone: '0900000000' },
      currency: 'VND',
    });

    const pdf = await createReceiptPdf(3, { id: 8 }, false);

    expect(mocks.getReceipt).toHaveBeenCalledWith(3, { id: 8 }, false);
    expect(Buffer.isBuffer(pdf)).toBe(true);
    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
  });
});
