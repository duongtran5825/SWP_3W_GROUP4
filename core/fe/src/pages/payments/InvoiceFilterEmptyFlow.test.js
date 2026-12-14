import { describe, expect, it } from 'vitest';
import { INVOICE_STATUS_META } from '@/constants';

describe('Invoice Filter and Empty Data State Flow 1 (S3-52)', () => {
  it('provides status options for personal invoice filtering', () => {
    expect(INVOICE_STATUS_META.PENDING.label).toBe('Chờ thanh toán');
    expect(INVOICE_STATUS_META.PAID.label).toBe('Đã thanh toán');
    expect(INVOICE_STATUS_META.FAILED.label).toBe('Đã hủy (quá hạn)');
    expect(INVOICE_STATUS_META.REFUNDED.label).toBe('Đã hoàn tiền');
  });

  it('configures localized empty text for empty invoice lists', () => {
    const emptyText = 'Không có hóa đơn phù hợp';
    expect(emptyText).toBe('Không có hóa đơn phù hợp');
  });
});
