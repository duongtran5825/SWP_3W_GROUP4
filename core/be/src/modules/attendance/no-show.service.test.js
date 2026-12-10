import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SETTING_KEYS } from '@scms/shared';

const mocks = vi.hoisted(() => ({ getValue: vi.fn(), createForUsers: vi.fn() }));

vi.mock('../../config/db.js', () => ({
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
  withScheduleTransaction: vi.fn(),
  writeScheduleAudit: vi.fn(),
}));

const { refreshNoShowBlock } = await import('./no-show.service.js');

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
});
