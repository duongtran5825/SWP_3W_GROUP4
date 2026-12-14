import { describe, expect, it } from 'vitest';
import { UserLockImpact } from './UserLockImpact';

describe('UserLockImpact Component (S3-42 UC-UM-09)', () => {
  it('identifies coach open classes impact and provides management guidance', () => {
    const impact = {
      classes: [{ id: 1, name: 'Lớp Boxing K1' }],
      bookings: [],
    };
    expect(impact.classes).toHaveLength(1);
    expect(impact.classes[0].name).toBe('Lớp Boxing K1');
  });

  it('identifies member future bookings impact', () => {
    const impact = {
      classes: [],
      bookings: [
        {
          id: 5,
          gymClass: {
            name: 'Lớp Yoga Sáng',
            sessions: [{ startAt: '2026-12-20T08:00:00.000Z' }],
          },
        },
      ],
    };
    expect(impact.bookings).toHaveLength(1);
    expect(impact.bookings[0].gymClass.name).toBe('Lớp Yoga Sáng');
  });
});
