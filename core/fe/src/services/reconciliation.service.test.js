import { beforeEach, describe, expect, it, vi } from 'vitest';
import { http } from './http';
import {
  addReconciliationContact,
  confirmReconciliationPayment,
  getReconciliationCase,
  getReconciliationSummary,
  ignoreReconciliationCase,
  listReconciliations,
  rejectReconciliationClaim,
} from './reconciliation.service';

vi.mock('./http', () => ({
  http: { get: vi.fn(), post: vi.fn() },
}));

beforeEach(() => vi.clearAllMocks());

describe('reconciliation.service (S2-49)', () => {
  it('fetches reconciliation queue, summary, and case detail', () => {
    const params = { page: 1, pageSize: 10, reason: 'MEMBER_CLAIM' };
    listReconciliations(params);
    getReconciliationSummary();
    getReconciliationCase(12);

    expect(http.get).toHaveBeenNthCalledWith(1, '/reconciliations', { params });
    expect(http.get).toHaveBeenNthCalledWith(2, '/reconciliations/summary');
    expect(http.get).toHaveBeenNthCalledWith(3, '/reconciliations/12');
  });

  it('submits manual payment confirmation via POST /reconciliations/:id/confirm', () => {
    const payload = { amount: 500000, reference: 'FT2612090001' };
    confirmReconciliationPayment(12, payload);
    expect(http.post).toHaveBeenCalledWith('/reconciliations/12/confirm', payload);
  });

  it('submits contact log, reject claim, and ignore case actions', () => {
    const contact = { channel: 'PHONE', content: 'Đã xác minh biên lai', result: 'Khớp sao kê' };
    addReconciliationContact(12, contact);
    rejectReconciliationClaim(12, { note: 'Không tìm thấy giao dịch' });
    ignoreReconciliationCase(15, { note: 'Giao dịch kiểm thử' });

    expect(http.post).toHaveBeenNthCalledWith(1, '/reconciliations/12/contacts', contact);
    expect(http.post).toHaveBeenNthCalledWith(2, '/reconciliations/12/reject', {
      note: 'Không tìm thấy giao dịch',
    });
    expect(http.post).toHaveBeenNthCalledWith(3, '/reconciliations/15/ignore', {
      note: 'Giao dịch kiểm thử',
    });
  });
});
