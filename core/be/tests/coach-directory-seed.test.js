import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PERMISSIONS } from '@scms/shared';
import { cleanDuplicateDemoSubjects } from '../prisma/seed/training-open-classes.seed.js';

const db = vi.hoisted(() => ({
  subject: { findMany: vi.fn(), updateMany: vi.fn() },
  coachSubject: { createMany: vi.fn() },
}));

vi.mock('../src/config/db.js', () => ({
  Enums: {},
  prisma: { $transaction: (run) => run(db) },
}));

describe('demo coach directory', () => {
  beforeEach(() => vi.resetAllMocks());

  it('copies all eligible assignments before disabling duplicate subjects, including previously hidden ones', async () => {
    db.subject.findMany
      .mockResolvedValueOnce([
        { id: 1, name: 'DEMO · Yoga', coaches: [{ coachId: 3 }] },
        { id: 2, name: 'DEMO · Fitness', coaches: [{ coachId: 4 }, { coachId: 27 }] },
        { id: 3, name: 'HD · Pilates', coaches: [{ coachId: 8 }] },
      ])
      .mockResolvedValueOnce([
        { id: 13, name: 'Yoga' },
        { id: 14, name: 'Fitness' },
      ]);
    await cleanDuplicateDemoSubjects();

    const [legacy, current] = db.subject.findMany.mock.calls.map(([query]) => query);
    expect(legacy.where).not.toHaveProperty('isActive');
    expect(legacy.select.coaches.where.coach.role.permissions.some.permission.code).toBe(
      PERMISSIONS.SCHEDULE_VIEW_TEACHING,
    );
    expect(current.where.isActive).toBe(true);
    expect(db.coachSubject.createMany).toHaveBeenCalledWith({
      data: [
        { coachId: 3, subjectId: 13 },
        { coachId: 4, subjectId: 14 },
        { coachId: 27, subjectId: 14 },
      ],
      skipDuplicates: true,
    });
    expect(db.subject.updateMany).toHaveBeenCalledWith({
      where: { id: { in: [1, 2] }, isActive: true },
      data: { isActive: false },
    });
    expect(db.coachSubject.createMany).toHaveBeenCalledBefore(db.subject.updateMany);
  });

  it('keeps the original subject when there is no active equivalent', async () => {
    db.subject.findMany
      .mockResolvedValueOnce([{ id: 1, name: 'DEMO · Yoga', coaches: [{ coachId: 3 }] }])
      .mockResolvedValueOnce([{ id: 2, name: 'Yoga nâng cao' }]);
    await cleanDuplicateDemoSubjects();
    expect(db.coachSubject.createMany).not.toHaveBeenCalled();
    expect(db.subject.updateMany).not.toHaveBeenCalled();
  });
});
