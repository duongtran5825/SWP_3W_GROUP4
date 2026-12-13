import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  getBookingActions: vi.fn(),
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
vi.mock('./class-booking-policy.service.js', () => ({
  getBookingActions: mocks.getBookingActions,
}));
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

const now = new Date('2026-12-09T12:00:00.000Z');
const item = {
  id: 4,
  name: 'Yoga',
  status: 'OPEN',
  capacity: 1,
  registrationStartAt: new Date('2026-12-08T12:00:00.000Z'),
  registrationEndAt: new Date('2026-12-12T12:00:00.000Z'),
  _count: { enrollments: 0 },
};
const makeDb = (gymClass, waiting = []) => ({
  classWaitlist: {
    updateMany: vi.fn().mockResolvedValue({ count: 0 }),
    findMany: vi.fn().mockResolvedValue(waiting),
    update: vi.fn().mockResolvedValue({}),
  },
  gymClass: { findUnique: vi.fn().mockResolvedValue(gymClass) },
});

describe('promoteWaitlist', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.heldSeats.mockResolvedValue(0);
    mocks.getValue.mockResolvedValue(24);
    mocks.getBookingActions.mockImplementation(async (_db, _item, memberId) => ({
      canEnroll: memberId !== 11,
      enrollReason: 'Không đủ điều kiện đăng ký',
    }));
  });

  it('skips an ineligible member and offers the released seat to the next waiting member', async () => {
    const db = makeDb(item, [
      { id: 1, memberId: 11 },
      { id: 2, memberId: 12 },
    ]);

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

  it('cancels active entries when registration ends, even when an offer expires at that instant', async () => {
    const db = makeDb({ ...item, registrationEndAt: now });

    await promoteWaitlist(db, item.id, now);

    expect(db.classWaitlist.updateMany).toHaveBeenCalledExactlyOnceWith({
      where: { classId: item.id, status: { in: ['WAITING', 'OFFERED'] } },
      data: { status: 'CANCELLED' },
    });
    expect(mocks.createForUsers).not.toHaveBeenCalled();
  });

  it('preserves waiting entries when registration is moved to a later date', async () => {
    const db = makeDb({ ...item, registrationStartAt: item.registrationEndAt });

    await promoteWaitlist(db, item.id, now);

    expect(db.classWaitlist.findMany).not.toHaveBeenCalled();
    expect(db.classWaitlist.update).not.toHaveBeenCalled();
    expect(mocks.createForUsers).not.toHaveBeenCalled();
  });

  it('expires the previous offer and caps the next offer at the registration deadline', async () => {
    const deadline = new Date('2026-12-09T13:00:00.000Z');
    const db = makeDb({ ...item, registrationEndAt: deadline }, [{ id: 2, memberId: 12 }]);

    await promoteWaitlist(db, item.id, now);

    expect(db.classWaitlist.updateMany).toHaveBeenCalledWith({
      where: { classId: item.id, status: 'OFFERED', offeredUntil: { lte: now } },
      data: { status: 'EXPIRED' },
    });
    expect(db.classWaitlist.findMany).toHaveBeenCalledWith({
      where: { classId: item.id, status: 'WAITING' },
      orderBy: [{ joinedAt: 'asc' }, { id: 'asc' }],
    });
    expect(db.classWaitlist.update).toHaveBeenCalledExactlyOnceWith({
      where: { id: 2 },
      data: { status: 'OFFERED', offeredUntil: deadline },
    });
  });
});
