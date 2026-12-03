import { beforeEach, describe, expect, it, vi } from 'vitest';
import { http } from '@/services/http';
import { downloadReceipt, getInvoice, getReceipt, listInvoices } from '@/services/payment.service';

vi.mock('@/services/http', () => ({ http: { get: vi.fn() } }));

beforeEach(() => vi.clearAllMocks());

describe('invoice API client', () => {
  it('uses the own-invoice endpoint when a viewer lacks all-invoice scope', () => {
    const params = { page: 2, pageSize: 10, status: 'PAID' };
    listInvoices(params, { own: true });
    expect(http.get).toHaveBeenCalledWith('/invoices/me', { params, signal: undefined });
    listInvoices(params);
    expect(http.get).toHaveBeenCalledWith('/invoices', { params, signal: undefined });
  });

  it('loads an invoice and its printable receipt via separate routes, preserving binary PDF', () => {
    getInvoice(23);
    getReceipt(23);
    downloadReceipt(23);
    expect(http.get).toHaveBeenNthCalledWith(1, '/invoices/23', { signal: undefined });
    expect(http.get).toHaveBeenNthCalledWith(2, '/invoices/23/receipt', { signal: undefined });
    expect(http.get).toHaveBeenNthCalledWith(3, '/invoices/23/receipt.pdf', {
      responseType: 'blob',
    });
  });
});
