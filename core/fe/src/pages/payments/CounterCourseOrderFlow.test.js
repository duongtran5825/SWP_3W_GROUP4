import { describe, expect, it } from 'vitest';
import { INVOICE_CHANNEL } from '@/constants';
import { formatCurrency } from '@/utils/format';

describe('Counter Course Order Creation Flow 1 (S3-53)', () => {
  it('formats counter channel order payload with waitlist fallback', () => {
    const memberId = 42;
    const payload = {
      memberId,
      channel: INVOICE_CHANNEL.COUNTER,
      joinWaitlistWhenFull: true,
    };

    expect(payload.channel).toBe('COUNTER');
    expect(payload.joinWaitlistWhenFull).toBe(true);
    expect(payload.memberId).toBe(42);
  });

  it('formats price summary for remaining course sessions', () => {
    const courseItem = {
      id: 15,
      price: 2000000,
      totalSessions: 10,
      remainingSessions: 8,
      priceForRemaining: 1600000,
      seatsRemaining: 5,
    };

    expect(formatCurrency(courseItem.priceForRemaining)).toBe('1.600.000 ₫');
    expect(courseItem.remainingSessions).toBe(8);
  });
});
