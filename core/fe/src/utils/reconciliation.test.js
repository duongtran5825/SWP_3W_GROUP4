import { describe, expect, it } from 'vitest';
import {
  canConfirmManualPayment,
  canIgnoreReconciliationCase,
  canRejectReconciliationClaim,
  cleanReconciliationQueryParams,
  formatConfirmOutcomeMessage,
  getSuggestedConfirmAmount,
  needsContactBeforeConfirm,
} from './reconciliation';

describe('reconciliation helpers (S2-49)', () => {
  it('allows manual confirmation only for active MEMBER_CLAIM or UNDERPAID cases with invoice and no refunds', () => {
    expect(
      canConfirmManualPayment({
        status: 'OPEN',
        reason: 'MEMBER_CLAIM',
        invoiceId: 10,
        refunds: [],
      }),
    ).toBe(true);
    expect(
      canConfirmManualPayment({
        status: 'WAITING_TOPUP',
        reason: 'UNDERPAID',
        invoiceId: 10,
        refunds: [],
      }),
    ).toBe(true);
    expect(
      canConfirmManualPayment({
        status: 'OPEN',
        reason: 'NO_MATCH',
        invoiceId: 10,
      }),
    ).toBe(false);
    expect(
      canConfirmManualPayment({
        status: 'MATCHED',
        reason: 'MEMBER_CLAIM',
        invoiceId: 10,
      }),
    ).toBe(false);
    expect(
      canConfirmManualPayment({
        status: 'OPEN',
        reason: 'MEMBER_CLAIM',
        invoiceId: 10,
        refunds: [{ id: 1 }],
      }),
    ).toBe(false);
  });

  it('enforces BR-PAY-19 contact check before resolving MEMBER_CLAIM but not UNDERPAID', () => {
    expect(needsContactBeforeConfirm({ reason: 'MEMBER_CLAIM', contacts: [] })).toBe(true);
    expect(needsContactBeforeConfirm({ reason: 'MEMBER_CLAIM', contacts: [{ id: 1 }] })).toBe(
      false,
    );
    expect(needsContactBeforeConfirm({ reason: 'UNDERPAID', contacts: [] })).toBe(false);
  });

  it('suggests appropriate default confirm amount and evaluates reject/ignore rules', () => {
    expect(
      getSuggestedConfirmAmount({ reason: 'UNDERPAID', amount: 300000, invoiceMissing: 200000 }),
    ).toBe(200000);
    expect(
      getSuggestedConfirmAmount({ reason: 'MEMBER_CLAIM', amount: 500000, invoiceMissing: 500000 }),
    ).toBe(500000);

    expect(canRejectReconciliationClaim({ status: 'OPEN', reason: 'MEMBER_CLAIM' })).toBe(true);
    expect(canRejectReconciliationClaim({ status: 'OPEN', reason: 'UNDERPAID' })).toBe(false);
    expect(
      canIgnoreReconciliationCase({ status: 'OPEN', reason: 'NO_MATCH', invoiceId: null }),
    ).toBe(true);
    expect(canIgnoreReconciliationCase({ status: 'OPEN', reason: 'NO_MATCH', invoiceId: 5 })).toBe(
      false,
    );
  });

  it('formats confirm outcomes and strips empty query parameters', () => {
    expect(formatConfirmOutcomeMessage({ outcome: 'PAID' })).toContain('Đã thanh toán');
    expect(formatConfirmOutcomeMessage({ outcome: 'UNDERPAID', missing: 150000 })).toContain(
      'Chờ chuyển bù',
    );
    expect(formatConfirmOutcomeMessage({ outcome: 'OVERPAID' })).toContain('Chuyển thừa');
    expect(
      cleanReconciliationQueryParams({
        page: 1,
        status: undefined,
        reason: 'UNDERPAID',
        overdue: '',
      }),
    ).toEqual({ page: 1, reason: 'UNDERPAID' });
  });
});
