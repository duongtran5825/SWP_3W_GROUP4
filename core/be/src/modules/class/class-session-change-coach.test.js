import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  transaction: vi.fn(),
  assertSessionResources: vi.fn(),
  queueClassEvent: vi.fn(),
  createForUsers: vi.fn(),
  writeScheduleAudit: vi.fn(),
  assertCoachTeachesSubject: vi.fn(),
}));

vi.mock('../../config/db.js', () => ({
  Enums: {
    ClassStatus: { CANCELLED: 'CANCELLED' },
    EnrollmentStatus: { BOOKED: 'BOOKED', PENDING_PAYMENT: 'PENDING_PAYMENT' },
    UserStatus: { ACTIVE: 'ACTIVE' },
    SessionStatus: { SCHEDULED: 'SCHEDULED' },
    NotificationKind: { CLASS_CHANGED: 'CLASS_CHANGED' },
  },
}));
vi.mock('./class-reschedule-policy.service.js', () => ({
  assertRescheduleNotice: vi.fn(),
  assertRescheduleMembers: vi.fn(),
}));
vi.mock('../cancellation/center-cancel.service.js', () => ({
  compensateSessionCancelled: vi.fn(),
}));
vi.mock('../../common/utils/schedule-transaction.js', () => ({
  withScheduleTransaction: mocks.transaction,
  writeScheduleAudit: mocks.writeScheduleAudit,
}));
vi.mock('./session-resource.service.js', () => ({
  assertSessionResources: mocks.assertSessionResources,
}));
vi.mock('./class-event.service.js', () => ({ queueClassEvent: mocks.queueClassEvent }));
vi.mock('./class-exception.service.js', () => ({ refreshCancellationExceptions: vi.fn() }));
vi.mock('../notification/notification.service.js', () => ({
  createForUsers: mocks.createForUsers,
}));
vi.mock('../operating-frame/operating-frame.service.js', () => ({
  assertSessionWithinFrames: vi.fn(),
}));
vi.mock('./class-schedule.service.js', () => ({
  assertCoachTeachesSubject: mocks.assertCoachTeachesSubject,
  COACH_WITH_SUBJECTS: {},
}));

const { changeCoach } = await import('./class-session.service.js');

describe('changeCoach', () => {
  let db;
  const gymClass = { id: 6, name: 'Yoga', subjectId: 3, coachId: 20, roomId: 4 };
  const selectedSession = {
    id: 102,
    classId: gymClass.id,
    coachId: 20,
    roomId: 4,
    startAt: new Date('2026-12-16T03:00:00.000Z'),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    db = {
      gymClass: { findUnique: vi.fn().mockResolvedValue(gymClass), update: vi.fn() },
      user: { findFirst: vi.fn().mockResolvedValue({ id: 30, fullName: 'HLV Mới' }) },
      classSession: {
        findMany: vi
          .fn()
          .mockResolvedValue([
            { ...selectedSession, id: 101, startAt: new Date('2026-12-10T03:00:00.000Z') },
            selectedSession,
          ]),
        updateMany: vi.fn().mockResolvedValue({ count: 1 }),
      },
    };
    mocks.transaction.mockImplementation((callback) => callback(db));
  });

  it('changes only future sessions from the requested date and preserves the class default coach', async () => {
    const result = await changeCoach(gymClass.id, { coachId: 30, from: '2026-12-12' }, { id: 7 });

    expect(db.classSession.updateMany).toHaveBeenCalledWith({
      where: { id: { in: [selectedSession.id] } },
      data: { coachId: 30, coachName: 'HLV Mới' },
    });
    expect(db.gymClass.update).not.toHaveBeenCalled();
    expect(result).toEqual([{ ...selectedSession, coachId: 30, coachName: 'HLV Mới' }]);
    expect(mocks.assertSessionResources).toHaveBeenCalledWith(
      db,
      [selectedSession],
      { roomId: 4, coachId: 30 },
      { ids: [selectedSession.id] },
    );
    expect(mocks.writeScheduleAudit).toHaveBeenCalled();
  });
});
