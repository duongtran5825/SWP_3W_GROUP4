import { describe, expect, it } from 'vitest';
import { ENROLLMENT_STATUS } from '@/constants/classes';
import { resolveProfileCourseSummary } from './profileSummary';

describe('resolveProfileCourseSummary (S1-45)', () => {
  it('uses activeCourseCount from profile when provided by server', () => {
    const result = resolveProfileCourseSummary({ id: 1, activeCourseCount: 3 }, []);
    expect(result.enrolledCount).toBe(3);
    expect(result.pendingCount).toBe(0);
  });

  it('counts BOOKED and PENDING_PAYMENT classes when profile omits activeCourseCount', () => {
    const classes = [
      { id: 10, name: 'Yoga Sáng', enrollment: { status: ENROLLMENT_STATUS.BOOKED } },
      { id: 11, name: 'Boxing Cơ Bản', enrollment: { status: ENROLLMENT_STATUS.BOOKED } },
      { id: 12, name: 'Pilates', enrollment: { status: ENROLLMENT_STATUS.PENDING_PAYMENT } },
      { id: 13, name: 'Bơi Lội', enrollment: null },
    ];
    const result = resolveProfileCourseSummary({ id: 2 }, classes);
    expect(result.enrolledCount).toBe(2);
    expect(result.pendingCount).toBe(1);
    expect(result.enrolledClasses.map((item) => item.id)).toEqual([10, 11]);
    expect(result.pendingClasses.map((item) => item.id)).toEqual([12]);
  });

  it('handles missing inputs safely', () => {
    const result = resolveProfileCourseSummary(null, null);
    expect(result).toEqual({
      enrolledCount: 0,
      pendingCount: 0,
      enrolledClasses: [],
      pendingClasses: [],
    });
  });
});
