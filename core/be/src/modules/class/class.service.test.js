import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  db: {
    gymClass: { findUnique: vi.fn(), update: vi.fn() },
    classWaitlist: { count: vi.fn() },
    courseOrder: { count: vi.fn() },
    classEnrollment: { count: vi.fn() },
  },
  writeScheduleAudit: vi.fn(),
  assertCapacityAvailable: vi.fn(),
  assertClassEditable: vi.fn(),
  buildSessions: vi.fn(),
  validateResources: vi.fn(),
  syncFutureSessions: vi.fn(),
}));

vi.mock('../../common/utils/schedule-transaction.js', () => ({
  withScheduleTransaction: (work) => work(mocks.db),
  writeScheduleAudit: mocks.writeScheduleAudit,
}));
vi.mock('./class.mapper.js', () => ({ CLASS_INCLUDE: {}, toClassView: (x) => x }));
vi.mock('./class-edit-policy.service.js', () => ({
  assertCapacityAvailable: mocks.assertCapacityAvailable,
  assertClassEditable: mocks.assertClassEditable,
}));
vi.mock('./class-schedule.service.js', () => ({
  buildSessions: mocks.buildSessions,
  validateResources: mocks.validateResources,
}));
vi.mock('./class-session-sync.service.js', () => ({
  syncFutureSessions: mocks.syncFutureSessions,
}));

const { update } = await import('./class.service.js');

describe('classService.update', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.db.classWaitlist.count.mockResolvedValue(0);
    mocks.db.courseOrder.count.mockResolvedValue(0);
    mocks.db.classEnrollment.count.mockResolvedValue(0);
  });

  it('updates recurring sessions and writes JSON-safe audit snapshots', async () => {
    const old = {
      id: 3,
      name: 'Yoga',
      description: null,
      subjectId: 1,
      roomId: 2,
      coachId: 4,
      capacity: 10,
      startsOn: new Date('2025-01-05T00:00:00.000Z'),
      endsOn: new Date('2025-02-05T00:00:00.000Z'),
      weeklySchedule: [{ dayOfWeek: 0, startTime: '10:00', endTime: '11:00' }],
      registrationStartAt: new Date('2024-12-01T00:00:00.000Z'),
      registrationEndAt: new Date('2025-01-04T00:00:00.000Z'),
      status: 'OPEN',
      price: 100,
      sessions: [],
    };
    const data = {
      name: 'Yoga updated',
      description: null,
      subjectId: 1,
      roomId: 8,
      coachId: 4,
      capacity: 10,
      startsOn: '2025-01-05',
      endsOn: '2025-02-05',
      weeklySchedule: old.weeklySchedule,
      registrationStartAt: '2024-12-01T00:00:00.000Z',
      registrationEndAt: '2025-01-04T00:00:00.000Z',
      price: 100,
    };
    const actor = { id: 12 };
    mocks.db.gymClass.findUnique.mockResolvedValue(old);
    mocks.db.gymClass.update.mockResolvedValue({ ...old, name: data.name, roomId: data.roomId });
    mocks.buildSessions.mockReturnValue([]);
    mocks.validateResources.mockResolvedValue({ roomId: 8, coachId: 4 });

    await update(old.id, data, actor);

    expect(mocks.syncFutureSessions).toHaveBeenCalledOnce();
    expect(mocks.writeScheduleAudit).toHaveBeenCalledWith(
      mocks.db,
      actor,
      expect.objectContaining({
        action: 'UPDATE',
        entity: 'GymClass',
        entityId: 3,
        meta: data,
      }),
    );
    expect(mocks.writeScheduleAudit.mock.calls[0][2].meta.startsOn).toBe('2025-01-05');
  });
});
