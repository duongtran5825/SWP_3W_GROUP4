import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PERMISSIONS as P } from '@scms/shared';

const mocks = vi.hoisted(() => ({
  sessions: vi.fn(),
  transaction: vi.fn(),
  findMany: vi.fn(),
  count: vi.fn(),
  findFirst: vi.fn(),
  findSubjects: vi.fn(),
}));

vi.mock('../../config/db.js', () => ({
  Enums: { SessionStatus: { CANCELLED: 'CANCELLED' }, UserStatus: { ACTIVE: 'ACTIVE' } },
  prisma: {
    classSession: { count: mocks.sessions },
    $transaction: mocks.transaction,
    user: { findMany: mocks.findMany, count: mocks.count, findFirst: mocks.findFirst },
    subject: { findMany: mocks.findSubjects },
  },
}));

const { getCoach, getCoachPhoto, listCoaches, listCoachSubjects } =
  await import('./coach-directory.service.js');
const teacher = {
  status: 'ACTIVE',
  role: { permissions: { some: { permission: { code: P.SCHEDULE_VIEW_TEACHING } } } },
};
const subject = { isActive: true };

describe('coach directory privacy', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.transaction.mockImplementation((queries) => Promise.all(queries));
  });

  it('does not expose contact fields when the coach has not opted in', async () => {
    mocks.findMany.mockResolvedValue([
      {
        id: 12,
        fullName: 'HLV Demo',
        email: 'login@example.test',
        coachProfile: {
          bio: 'Giới thiệu',
          experienceYears: 4,
          publicEmail: 'private@example.test',
          publicPhone: '0901234567',
          zalo: '0901234567',
          showContact: false,
        },
        coachSubjects: [{ subject: { id: 2, name: 'Yoga' } }],
      },
    ]);
    mocks.count.mockResolvedValue(1);

    const result = await listCoaches({ page: 1, pageSize: 10 });

    expect(result.items[0].profile).toEqual({
      bio: 'Giới thiệu',
      experienceYears: 4,
      certifications: [],
      showContact: false,
      avatarAvailable: false,
      coverAvailable: false,
    });
    expect(JSON.stringify(result)).not.toContain('private@example.test');
    expect(JSON.stringify(result)).not.toContain('login@example.test');
    expect(JSON.stringify(result)).not.toContain('0901234567');
  });

  it.each([undefined, 2])(
    'requires an active teaching subject for filter %s',
    async (subjectId) => {
      mocks.findMany.mockResolvedValue([]);
      mocks.count.mockResolvedValue(12);
      const where = {
        ...teacher,
        coachSubjects: { some: { subject, ...(subjectId && { subjectId }) } },
      };
      const result = await listCoaches({ page: 2, pageSize: 5, subjectId });
      expect(mocks.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where, skip: 5, take: 5 }),
      );
      expect(mocks.count).toHaveBeenCalledWith({ where });
      expect(result.meta).toEqual({ page: 2, pageSize: 5, total: 12, totalPages: 3 });
    },
  );

  it('counts completed teaching sessions, using the class coach only for unassigned sessions', async () => {
    mocks.findFirst.mockResolvedValue({ id: 12, fullName: 'Lê Minh', coachSubjects: [] });
    mocks.sessions.mockResolvedValue(9);
    expect(await getCoach(12)).toMatchObject({ completedSessions: 9 });
    expect(mocks.sessions).toHaveBeenCalledWith({
      where: {
        status: { not: 'CANCELLED' },
        endAt: { lte: expect.any(Date) },
        OR: [{ coachId: 12 }, { coachId: null, gymClass: { coachId: 12 } }],
      },
    });
  });

  it('applies the same eligibility to the filter subjects, detail and avatar', async () => {
    await listCoachSubjects();
    expect(mocks.findSubjects).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { ...subject, coaches: { some: { coach: teacher } } },
      }),
    );
    mocks.findFirst.mockResolvedValue(null);
    const where = { id: 12, ...teacher, coachSubjects: { some: { subject } } };
    await expect(getCoach(12)).rejects.toMatchObject({ statusCode: 404 });
    await expect(getCoachPhoto(12)).rejects.toMatchObject({ statusCode: 404 });
    expect(mocks.findFirst.mock.calls.map(([query]) => query.where)).toEqual([where, where]);
  });
});
