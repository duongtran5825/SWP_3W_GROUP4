import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ transaction: vi.fn() }));

vi.mock('../../config/db.js', () => ({
  Enums: { SessionStatus: { SCHEDULED: 'SCHEDULED' }, EnrollmentStatus: { BOOKED: 'BOOKED' } },
}));
vi.mock('../../common/utils/schedule-transaction.js', () => ({
  withScheduleTransaction: mocks.transaction,
  writeScheduleAudit: vi.fn(),
}));
vi.mock('../class/class-event.service.js', () => ({ queueClassEvent: vi.fn() }));
vi.mock('../class/class-session.service.js', () => ({
  loadFutureSession: vi.fn(),
  cancelSession: vi.fn(),
}));
vi.mock('../class/session-resource.service.js', () => ({ assertSessionResources: vi.fn() }));
vi.mock('../class/class-schedule.service.js', () => ({ ROOM_WITH_TYPE: {} }));

const { create } = await import('./room-maintenance.service.js');

describe('room maintenance', () => {
  let db;

  beforeEach(() => {
    vi.clearAllMocks();
    db = {
      room: { findUnique: vi.fn().mockResolvedValue({ id: 5 }) },
      classSession: {
        findMany: vi
          .fn()
          .mockResolvedValue([{ id: 42, startAt: new Date('2027-01-10T10:00:00.000Z') }]),
      },
      roomMaintenance: { create: vi.fn() },
    };
    mocks.transaction.mockImplementation((callback) => callback(db));
  });

  it('rejects stale maintenance assignments before recording the maintenance window', async () => {
    await expect(
      create(
        5,
        {
          startAt: '2027-01-10T09:00:00.000Z',
          endAt: '2027-01-10T12:00:00.000Z',
          reason: 'Repair',
          assignments: [],
        },
        { id: 8 },
      ),
    ).rejects.toThrow('Danh sách buổi đã thay đổi; hãy xem trước lại');

    expect(db.roomMaintenance.create).not.toHaveBeenCalled();
  });
});
