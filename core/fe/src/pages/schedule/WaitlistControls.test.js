import { describe, expect, it } from 'vitest';
import { getWaitlistAction, shouldShowEnrollmentAction } from '@/utils/classBookingPresentation';

describe('WaitlistControls Logic (S3-43 UC-CB-19)', () => {
  it('returns join action when seats are 0 and canJoinWaitlist is true', () => {
    const item = { id: 1, seatsRemaining: 0, canJoinWaitlist: true };
    const action = getWaitlistAction({ item, allowed: true, booked: false });
    expect(action).toBe('join');
  });

  it('returns leave action when member is already in waitlist (WAITING or OFFERED)', () => {
    const item = { id: 1, waitlist: { status: 'WAITING' } };
    const action = getWaitlistAction({ item, allowed: true, booked: false });
    expect(action).toBe('leave');
  });

  it('returns null action when member is already booked in class', () => {
    const item = { id: 1, seatsRemaining: 0, canJoinWaitlist: true };
    const action = getWaitlistAction({ item, allowed: true, booked: true });
    expect(action).toBeNull();
  });

  it('calculates whether enrollment action should be displayed', () => {
    const item = { id: 1, canEnroll: false, seatsRemaining: 0, canJoinWaitlist: true };
    const show = shouldShowEnrollmentAction({ item, allowed: true, booked: false });
    expect(show).toBe(false);
  });
});
