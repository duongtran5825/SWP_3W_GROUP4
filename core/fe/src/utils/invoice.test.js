import { describe, expect, it } from 'vitest';
import { INVOICE_CHANNEL, INVOICE_STATUS } from '@/constants';
import {
  canCollectCash,
  cashDue,
  coursePaymentExpired,
  invoiceReceived,
  invoiceStatusMeta,
} from './invoice';

const NOW = new Date('2026-12-04T10:00:00.000Z').getTime();
const FUTURE = '2026-12-04T12:00:00.000Z';
const PAST = '2026-12-04T08:00:00.000Z';

describe('invoice utils', () => {
  it('computes received amount from receivedAmount or payments array', () => {
    expect(invoiceReceived({ receivedAmount: 200000 })).toBe(200000);
    expect(
      invoiceReceived({
        payments: [{ receivedAmount: 150000 }, { receivedAmount: 50000 }],
      }),
    ).toBe(200000);
    expect(cashDue({ amount: 500000, receivedAmount: 200000 })).toBe(300000);
    expect(cashDue({ amount: 500000, receivedAmount: 600000 })).toBe(0);
  });

  it('allows cash collection for pending COUNTER invoices and underpaid ONLINE invoices', () => {
    const counter = {
      status: INVOICE_STATUS.PENDING,
      channel: INVOICE_CHANNEL.COUNTER,
      kind: 'COURSE',
      amount: 500000,
      paymentDeadline: FUTURE,
    };
    const onlineUnderpaid = {
      ...counter,
      channel: INVOICE_CHANNEL.ONLINE,
      receivedAmount: 200000,
    };
    const onlineUnpaid = {
      ...counter,
      channel: INVOICE_CHANNEL.ONLINE,
      receivedAmount: 0,
    };

    expect(canCollectCash({ invoice: counter, canRecordCash: true, now: NOW })).toBe(true);
    expect(canCollectCash({ invoice: counter, canRecordCash: false, now: NOW })).toBe(false);
    expect(canCollectCash({ invoice: onlineUnderpaid, canRecordCash: true, now: NOW })).toBe(true);
    expect(canCollectCash({ invoice: onlineUnpaid, canRecordCash: true, now: NOW })).toBe(false);
  });

  it('blocks cash collection when expired, paid, or fully received', () => {
    const expired = {
      status: INVOICE_STATUS.PENDING,
      channel: INVOICE_CHANNEL.COUNTER,
      kind: 'COURSE',
      amount: 500000,
      paymentDeadline: PAST,
    };
    expect(coursePaymentExpired(expired, NOW)).toBe(true);
    expect(canCollectCash({ invoice: expired, canRecordCash: true, now: NOW })).toBe(false);
    expect(
      canCollectCash({
        invoice: { ...expired, paymentDeadline: FUTURE, status: INVOICE_STATUS.PAID },
        canRecordCash: true,
        now: NOW,
      }),
    ).toBe(false);
    expect(
      canCollectCash({
        invoice: { ...expired, paymentDeadline: FUTURE, receivedAmount: 500000 },
        canRecordCash: true,
        now: NOW,
      }),
    ).toBe(false);
  });

  it('returns clear status labels for pending counter and online invoices', () => {
    expect(
      invoiceStatusMeta(
        { status: INVOICE_STATUS.PENDING, channel: INVOICE_CHANNEL.COUNTER, amount: 500000 },
        NOW,
      ).label,
    ).toBe('Chờ thu tại quầy');
    expect(
      invoiceStatusMeta(
        {
          status: INVOICE_STATUS.PENDING,
          channel: INVOICE_CHANNEL.ONLINE,
          amount: 500000,
          receivedAmount: 100000,
          expiresAt: FUTURE,
        },
        NOW,
      ).label,
    ).toBe('Chờ chuyển bù');
  });
});
