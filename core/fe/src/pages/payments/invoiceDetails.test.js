import { PERMISSIONS } from '@scms/shared';
import { describe, expect, it } from 'vitest';
import { INVOICE_STATUS } from '@/constants';
import { canIssueReceipt, getLinkedEnrollment, invoiceDeadline } from './invoiceDetails';

const invoice = { id: 23, userId: 7, status: INVOICE_STATUS.PAID };
const allow =
  (...granted) =>
  (...requested) =>
    requested.some((permission) => granted.includes(permission));

describe('invoice detail', () => {
  it('keeps the original payment deadline distinct from the hold release time', () => {
    const paymentDeadline = '2026-12-02T13:00:00.000Z';
    const holdReleaseAt = '2026-12-02T13:05:00.000Z';
    expect(invoiceDeadline({ paymentDeadline, holdReleaseAt })).toBe(paymentDeadline);
    expect(invoiceDeadline({ expiresAt: paymentDeadline, holdReleaseAt })).toBe(paymentDeadline);
  });

  it('only displays a registration when its invoice matches', () => {
    const enrollment = { invoiceId: invoice.id, status: 'PENDING_PAYMENT' };
    expect(getLinkedEnrollment(invoice, { enrollment })).toBe(enrollment);
    expect(
      getLinkedEnrollment(invoice, { enrollment: { ...enrollment, invoiceId: 24 } }),
    ).toBeNull();
    expect(getLinkedEnrollment(invoice, null)).toBeNull();
  });
});

describe('receipt permission', () => {
  it('allows paid receipts for full export or the owner with own receipt access', () => {
    expect(canIssueReceipt({ invoice, viewerId: 5, can: allow(PERMISSIONS.INVOICE_EXPORT) })).toBe(
      true,
    );
    expect(
      canIssueReceipt({ invoice, viewerId: 7, can: allow(PERMISSIONS.INVOICE_EXPORT_OWN) }),
    ).toBe(true);
    expect(
      canIssueReceipt({ invoice, viewerId: 7, can: allow(PERMISSIONS.INVOICE_READ_OWN) }),
    ).toBe(true);
  });

  it('requires global export for another member and never prints a pending invoice', () => {
    expect(
      canIssueReceipt({
        invoice,
        viewerId: 5,
        can: allow(PERMISSIONS.INVOICE_READ_ALL, PERMISSIONS.INVOICE_EXPORT_OWN),
      }),
    ).toBe(false);
    expect(
      canIssueReceipt({
        invoice: { ...invoice, status: INVOICE_STATUS.PENDING },
        viewerId: 7,
        can: allow(PERMISSIONS.INVOICE_EXPORT),
      }),
    ).toBe(false);
  });
});
