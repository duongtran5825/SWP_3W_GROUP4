import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  getClassActions: vi.fn(),
  heldSeats: vi.fn(),
  getValue: vi.fn(),
  createForUsers: vi.fn(),
}));

vi.mock('../../config/db.js', () => ({
  Enums: {
    WaitlistStatus: {
      WAITING: 'WAITING',
      OFFERED: 'OFFERED',
      EXPIRED: 'EXPIRED',
      CANCELLED: 'CANCELLED',
    },
    ClassStatus: { OPEN: 'OPEN' },
    NotificationKind: { WAITLIST_OFFER: 'WAITLIST_OFFER' },
  },
}));
vi.mock('./class-booking-policy.service.js', () => ({ getClassActions: mocks.getClassActions }));
vi.mock('./class-member-eligibility.service.js', () => ({ heldSeats: mocks.heldSeats }));
vi.mock('./class.mapper.js', () => ({ CLASS_INCLUDE: {} }));
vi.mock('../../common/utils/schedule-transaction.js', () => ({
  withScheduleTransaction: vi.fn(),
  writeScheduleAudit: vi.fn(),
}));
vi.mock('../../config/logger.js', () => ({ logger: { error: vi.fn() } }));
vi.mock('../setting/setting.service.js', () => ({ getValue: mocks.getValue }));
vi.mock('../notification/notification.service.js', () => ({
  createForUsers: mocks.createForUsers,
}));

const { promoteWaitlist } = await import('./class-waitlist.service.js');

describe('promoteWaitlist', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.heldSeats.mockResolvedValue(0);
    mocks.getValue.mockResolvedValue(24);
    mocks.getClassActions.mockImplementation(async (_db, _item, memberId) => ({
      canEnroll: memberId !== 11,
      enrollReason: 'Không đủ điều kiện đăng ký',
    }));
  });

  it('skips an ineligible member and offers the released seat to the next waiting member', async () => {
    const now = new Date('2026-12-09T12:00:00.000Z');
    const item = {
      id: 4,
      name: 'Yoga',
      status: 'OPEN',
      capacity: 1,
      registrationEndAt: new Date('2026-12-12T12:00:00.000Z'),
      _count: { enrollments: 0 },
    };
    const waiting = [
      { id: 1, memberId: 11 },
      { id: 2, memberId: 12 },
    ];
    const db = {
      classWaitlist: {
        updateMany: vi.fn().mockResolvedValue({ count: 0 }),
        findMany: vi.fn().mockResolvedValue(waiting),
        update: vi.fn().mockResolvedValue({}),
      },
      gymClass: { findUnique: vi.fn().mockResolvedValue(item) },
    };

    await promoteWaitlist(db, item.id, now);

    expect(db.classWaitlist.update).toHaveBeenNthCalledWith(1, {
      where: { id: 1 },
      data: { status: 'CANCELLED' },
    });
    expect(db.classWaitlist.update).toHaveBeenNthCalledWith(2, {
      where: { id: 2 },
      data: { status: 'OFFERED', offeredUntil: new Date('2026-12-10T12:00:00.000Z') },
    });
    expect(mocks.createForUsers).toHaveBeenCalledWith(
      expect.objectContaining({ userIds: [12], kind: 'WAITLIST_OFFER' }),
    );
  });
});
