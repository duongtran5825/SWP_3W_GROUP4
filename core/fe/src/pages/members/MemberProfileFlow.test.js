import { describe, expect, it } from 'vitest';
import { resolveProfileCourseSummary } from './profileSummary';

describe('Member Profile, Course History and Notifications Flow 1 (S3-54)', () => {
  it('resolves profile course enrollment summary for member profile', () => {
    const profile = { id: 10, activeCourseCount: 2 };
    const classes = [
      { id: 101, name: 'Lớp Boxing' },
      { id: 102, name: 'Lớp Yoga' },
    ];

    const summary = resolveProfileCourseSummary(profile, classes);
    expect(summary.enrolledCount).toBe(2);
    expect(summary.pendingCount).toBe(0);
  });

  it('safely handles empty profile inputs', () => {
    const summary = resolveProfileCourseSummary(null, []);
    expect(summary.enrolledCount).toBe(0);
    expect(summary.pendingCount).toBe(0);
    expect(summary.enrolledClasses).toEqual([]);
  });
});
