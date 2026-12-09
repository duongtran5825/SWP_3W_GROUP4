import { describe, expect, it } from 'vitest';
import { formatPaymentCountdown, getClaimStatusMeta, getOnlinePaymentState } from './paymentQr';

describe('paymentQr helpers (S2-48)', () => {
  it('formats countdowns for minutes, hours, and expired deadlines', () => {
    const base = new Date('2026-05-10T10:00:00+07:00').getTime();
    expect(formatPaymentCountdown('2026-05-10T10:14:35+07:00', base)).toEqual({
      expired: false,
      remainingMs: 875000,
      label: '14:35',
    });
    expect(formatPaymentCountdown('2026-05-10T11:05:09+07:00', base)).toEqual({
      expired: false,
      remainingMs: 3909000,
      label: '01:05:09',
    });
    expect(formatPaymentCountdown('2026-05-10T09:59:59+07:00', base)).toEqual({
      expired: true,
      remainingMs: 0,
      label: '00:00',
    });
  });

  it('detects underpaid, overpaid, and webhook grace period states accurately', () => {
    const now = new Date('2026-05-10T10:16:00+07:00').getTime();
    const graceInvoice = {
      status: 'PENDING',
      channel: 'ONLINE',
      amount: 1000000,
      receivedAmount: 400000,
      paymentDeadline: '2026-05-10T10:15:00+07:00',
      holdReleaseAt: '2026-05-10T10:20:00+07:00',
      cases: [{ id: 8, status: 'OPEN', note: null }],
    };
    const state = getOnlinePaymentState(graceInvoice, now);
    expect(state.isGracePeriod).toBe(true);
    expect(state.isUnderpaid).toBe(true);
    expect(state.isOverpaid).toBe(false);
    expect(state.remainingAmount).toBe(600000);
    expect(state.latestClaim).toEqual({ id: 8, status: 'OPEN', note: null });

    const overpaid = getOnlinePaymentState(
      {
        status: 'PENDING',
        channel: 'ONLINE',
        amount: 1000000,
        receivedAmount: 1200000,
        expiresAt: '2026-05-10T10:30:00+07:00',
      },
      now,
    );
    expect(overpaid.isOverpaid).toBe(true);
    expect(overpaid.excessAmount).toBe(200000);
    expect(overpaid.isGracePeriod).toBe(false);
  });

  it('maps latest transfer claim status with rejection note', () => {
    expect(getClaimStatusMeta(null)).toBeNull();
    expect(getClaimStatusMeta({ status: 'OPEN' })).toEqual({
      type: 'info',
      title: 'Đã gửi báo chuyển khoản — đang chờ trung tâm đối chiếu',
      description: undefined,
    });
    expect(getClaimStatusMeta({ status: 'REJECTED', note: 'Không khớp sao kê' })).toEqual({
      type: 'error',
      title: 'Chưa xác nhận được giao dịch chuyển khoản',
      description: 'Lý do: Không khớp sao kê',
    });
  });
});
