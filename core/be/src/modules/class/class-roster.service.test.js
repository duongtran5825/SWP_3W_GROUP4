import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PERMISSIONS } from '@scms/shared';

const mocks = vi.hoisted(() => ({
  findClass: vi.fn(),
  findEnrollments: vi.fn(),
  findHistory: vi.fn(),
  findActors: vi.fn(),
  teaches: vi.fn(),
}));

vi.mock('../../config/db.js', () => ({
  prisma: {
    gymClass: { findUnique: mocks.findClass },
    classEnrollment: { findMany: mocks.findEnrollments },
    auditLog: { findMany: mocks.findHistory },
    user: { findMany: mocks.findActors },
  },
}));

vi.mock('./class-read.service.js', () => ({ teaches: mocks.teaches }));

const { getRoster } = await import('./class-roster.service.js');

describe('class roster access', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns enrollment data and audit history to users with roster permission', async () => {
    const items = [{ id: 21, classId: 7, member: { id: 4, fullName: 'Hội viên' } }];
    const history = [{ id: 50, userId: 2, entityId: '21' }];
    const actor = { id: 2, fullName: 'Quản lý' };
    mocks.findClass.mockResolvedValue({ id: 7, sessions: [] });
    mocks.findEnrollments.mockResolvedValue(items);
    mocks.findHistory.mockResolvedValue(history);
    mocks.findActors.mockResolvedValue([actor]);

    const result = await getRoster(7, {
      user: { id: 9 },
      permissions: new Set([PERMISSIONS.CLASS_VIEW_ROSTER]),
    });

    expect(mocks.findEnrollments).toHaveBeenCalledWith(
      expect.objectContaining({ where: { classId: 7 } }),
    );
    expect(result.items).toEqual(items);
    expect(result.history).toEqual([{ ...history[0], actor }]);
  });

  it('denies access when user has no roster permission and does not teach the class', async () => {
    mocks.findClass.mockResolvedValue({ id: 7, sessions: [] });
    mocks.teaches.mockReturnValue(false);

    await expect(getRoster(7, { user: { id: 9 }, permissions: new Set() })).rejects.toMatchObject({
      statusCode: 403,
    });
    expect(mocks.findEnrollments).not.toHaveBeenCalled();
  });

  it('allows the assigned coach to view the class roster', async () => {
    mocks.findClass.mockResolvedValue({ id: 7, sessions: [{ coachId: 9, status: 'SCHEDULED' }] });
    mocks.teaches.mockReturnValue(true);
    mocks.findEnrollments.mockResolvedValue([]);
    mocks.findHistory.mockResolvedValue([]);
    mocks.findActors.mockResolvedValue([]);

    await expect(getRoster(7, { user: { id: 9 }, permissions: new Set() })).resolves.toEqual({
      items: [],
      history: [],
    });
  });

  it('returns not found for an unknown class', async () => {
    mocks.findClass.mockResolvedValue(null);

    await expect(
      getRoster(999, { user: { id: 9 }, permissions: new Set([PERMISSIONS.CLASS_READ_ALL]) }),
    ).rejects.toMatchObject({ statusCode: 404 });
    expect(mocks.findEnrollments).not.toHaveBeenCalled();
  });
});
