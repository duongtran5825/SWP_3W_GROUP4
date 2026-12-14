import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SETTING_KEYS } from '@scms/shared';

const mocks = vi.hoisted(() => ({
  getValue: vi.fn(),
  createForUsers: vi.fn(),
  findMembers: vi.fn(),
  transaction: vi.fn(),
}));

vi.mock('../../config/db.js', () => ({
  prisma: { user: { findMany: mocks.findMembers } },
  Enums: {
    AttendanceStatus: { ABSENT: 'ABSENT' },
    SessionStatus: { CANCELLED: 'CANCELLED' },
    NotificationKind: { BOOKING_BLOCKED: 'BOOKING_BLOCKED' },
  },
}));
vi.mock('../setting/setting.service.js', () => ({ getValue: mocks.getValue }));
vi.mock('../notification/notification.service.js', () => ({
  createForUsers: mocks.createForUsers,
}));
vi.mock('../../common/utils/schedule-transaction.js', () => ({
  withScheduleTransaction: mocks.transaction,
  writeScheduleAudit: vi.fn(),
}));

const { computeNoShowBlock, refreshNoShowBlock } = await import('./no-show.service.js');
const { runNoShowJob } = await import('./no-show.job.js');

describe('refreshNoShowBlock', () => {
  const now = new Date('2026-12-09T12:00:00.000Z');
  let db;

  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getValue.mockImplementation(
      async (key) =>
        ({
          [SETTING_KEYS.CLASS_NO_SHOW_LIMIT]: 3,
          [SETTING_KEYS.CLASS_NO_SHOW_WINDOW_DAYS]: 30,
          [SETTING_KEYS.CLASS_NO_SHOW_BLOCK_DAYS]: 7,
        })[key],
    );
    db = {
      user: {
        findUnique: vi.fn().mockResolvedValue({ noShowWaivedAt: null, bookingBlockedUntil: null }),
        update: vi.fn().mockResolvedValue({}),
      },
      attendance: { findMany: vi.fn() },
    };
  });

  it('blocks bookings at the configured absence threshold and notifies the member', async () => {
    const latestAbsenceEnd = new Date('2026-12-08T10:00:00.000Z');
    db.attendance.findMany.mockResolvedValue(
      [
        latestAbsenceEnd,
        new Date('2026-12-05T10:00:00.000Z'),
        new Date('2026-12-01T10:00:00.000Z'),
      ].map((endAt) => ({ session: { endAt } })),
    );

    const blockedUntil = await refreshNoShowBlock(db, 27, now);

    expect(blockedUntil).toEqual(new Date('2026-12-15T10:00:00.000Z'));
    expect(db.user.update).toHaveBeenCalledWith({
      where: { id: 27 },
      data: { bookingBlockedUntil: blockedUntil },
    });
    expect(mocks.createForUsers).toHaveBeenCalledWith(
      expect.objectContaining({
        db,
        userIds: [27],
        eventKey: `no-show:27:${blockedUntil.toISOString()}`,
      }),
    );
  });

  it('does not block or notify before reaching the configured threshold', async () => {
    db.attendance.findMany.mockResolvedValue([
      { session: { endAt: new Date('2026-12-08T10:00:00.000Z') } },
      { session: { endAt: new Date('2026-12-05T10:00:00.000Z') } },
    ]);

    await expect(refreshNoShowBlock(db, 27, now)).resolves.toBeNull();

    expect(db.user.update).not.toHaveBeenCalled();
    expect(mocks.createForUsers).not.toHaveBeenCalled();
  });

  it('applies an absence as soon as its session ends, without a new attendance edit', async () => {
    const endAt = new Date('2026-12-09T11:00:00Z');
    const waivedAt = new Date('2026-12-07T12:00:00Z');
    const member = { id: 27, noShowWaivedAt: waivedAt, bookingBlockedUntil: null };
    db.user.findUnique.mockResolvedValue(member);
    db.attendance.findMany.mockImplementation(async ({ where }) => {
      const rows = [
        { session: { endAt } },
        ...[1, 2].map(() => ({ session: { endAt: new Date('2026-12-08T10:00:00Z') } })),
      ];
      return rows.filter((row) => row.session.endAt <= where.session.endAt.lte);
    });
    await expect(computeNoShowBlock(db, member, new Date(endAt.getTime() - 1))).resolves.toBeNull();
    const until = new Date('2026-12-16T11:00:00Z');
    await expect(computeNoShowBlock(db, member, endAt)).resolves.toEqual(until);
    expect(db.user.update).not.toHaveBeenCalled();

    mocks.findMembers.mockResolvedValue([{ id: member.id }]);
    mocks.transaction.mockImplementation((work) => work(db));
    await runNoShowJob(now);

    expect(db.attendance.findMany).toHaveBeenLastCalledWith(
      expect.objectContaining({
        where: {
          memberId: member.id,
          status: 'ABSENT',
          session: {
            status: { not: 'CANCELLED' },
            rescheduledAt: null,
            endAt: { gt: waivedAt, lte: now },
          },
        },
      }),
    );
    expect(db.user.update).toHaveBeenCalledExactlyOnceWith({
      where: { id: member.id },
      data: { bookingBlockedUntil: until },
    });
    expect(mocks.createForUsers).toHaveBeenCalledOnce();
  });

  it('clears a stored block if corrected attendance drops below the limit', async () => {
    db.user.findUnique.mockResolvedValue({
      id: 27,
      bookingBlockedUntil: new Date('2026-12-14T12:00:00Z'),
    });
    db.attendance.findMany.mockResolvedValue([]);
    await expect(refreshNoShowBlock(db, 27, now)).resolves.toBeNull();
    expect(db.user.update).toHaveBeenCalledWith({
      where: { id: 27 },
      data: { bookingBlockedUntil: null },
    });
    expect(mocks.createForUsers).not.toHaveBeenCalled();
  });
});
