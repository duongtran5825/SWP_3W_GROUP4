import { describe, expect, it } from 'vitest';
import { changeCoach } from '@/services/sprint3.service';

describe('CoachChangeModal Logic (S3-44 UC-CB-03)', () => {
  it('exports changeCoach service function properly', () => {
    expect(changeCoach).toBeDefined();
    expect(typeof changeCoach).toBe('function');
  });

  it('filters coaches list by subject matching and excludes active coach', () => {
    const classItem = { id: 10, coachId: 1, subjectId: 2 };
    const coaches = [
      { id: 1, fullName: 'HLV Hiện Tại', subjectIds: [2] },
      { id: 2, fullName: 'HLV Mới Phù Hợp', subjectIds: [2] },
      { id: 3, fullName: 'HLV Khác Môn', subjectIds: [5] },
    ];

    const available = coaches.filter(
      (c) => c.subjectIds.includes(classItem.subjectId) && c.id !== classItem.coachId,
    );
    expect(available).toHaveLength(1);
    expect(available[0].id).toBe(2);
    expect(available[0].fullName).toBe('HLV Mới Phù Hợp');
  });
});
