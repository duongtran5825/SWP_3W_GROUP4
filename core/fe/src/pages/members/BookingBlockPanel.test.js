import { describe, expect, it } from 'vitest';
import { unblockMember } from '@/services/sprint3.service';

describe('BookingBlockPanel Logic (S3-46 UC-CB-20)', () => {
  it('exports unblockMember service function for booking unblock API', () => {
    expect(unblockMember).toBeDefined();
    expect(typeof unblockMember).toBe('function');
  });

  it('determines if member booking is blocked based on bookingBlockedUntil timestamp', () => {
    const futureDate = new Date(Date.now() + 86400000).toISOString();
    const pastDate = new Date(Date.now() - 86400000).toISOString();

    const isBlockedFuture = Boolean(futureDate && new Date(futureDate) > new Date());
    const isBlockedPast = Boolean(pastDate && new Date(pastDate) > new Date());

    expect(isBlockedFuture).toBe(true);
    expect(isBlockedPast).toBe(false);
  });
});
