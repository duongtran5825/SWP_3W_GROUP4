import { beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({
  room: { findUnique: vi.fn() },
  classSession: { findMany: vi.fn() },
  roomMaintenance: { create: vi.fn() },
}));

vi.mock('../../config/db.js', () => ({
  prisma: db,
  Enums: {
    ClassStatus: { OPEN: 'OPEN', CLOSED: 'CLOSED' },
    SessionStatus: { SCHEDULED: 'SCHEDULED' },
    EnrollmentStatus: { BOOKED: 'BOOKED' },
  },
}));
vi.mock('../../common/utils/schedule-transaction.js', () => ({
  withScheduleTransaction: (work) => work(db),
  writeScheduleAudit: vi.fn(),
}));

const { create, preview } = await import('./room-maintenance.service.js');
const range = { startAt: '2099-01-10T18:00:00+07:00', endAt: '2099-01-10T19:00:00+07:00' };
const plan = { ...range, reason: 'Bảo trì máy lạnh' };
const actor = { id: 8 };

describe('room maintenance', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    db.room.findUnique.mockResolvedValue({ id: 5 });
    db.classSession.findMany.mockResolvedValue([]);
    db.roomMaintenance.create.mockResolvedValue({ id: 15 });
  });

  it('checks the actual room and uses the class room only for sessions without a room', async () => {
    db.classSession.findMany.mockResolvedValue([{ id: 42 }]);
    await expect(preview(5, range)).resolves.toEqual([{ id: 42, suggestions: [] }]);
    expect(db.classSession.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          status: 'SCHEDULED',
          gymClass: { status: { in: ['OPEN', 'CLOSED'] } },
          startAt: { lt: new Date(range.endAt) },
          endAt: { gt: new Date(range.startAt) },
          OR: [{ roomId: 5 }, { roomId: null, gymClass: { roomId: 5 } }],
        },
      }),
    );
  });

  it('rechecks the schedule before saving even after an empty preview', async () => {
    await expect(preview(5, range)).resolves.toEqual([]);
    db.classSession.findMany.mockResolvedValue([{ id: 42 }, { id: 43 }]);
    await expect(create(5, plan, actor)).rejects.toMatchObject({
      statusCode: 409,
      details: { sessionIds: [42, 43] },
    });
    expect(db.roomMaintenance.create).not.toHaveBeenCalled();
  });

  it.each([null, 6])(
    'blocks a legacy request to cancel or move a session to %s',
    async (roomId) => {
      db.classSession.findMany.mockResolvedValue([{ id: 42 }]);
      const assignments = [{ sessionId: 42, roomId }];
      await expect(create(5, { ...plan, assignments }, actor)).rejects.toThrow('trùng lịch học');
      expect(db.roomMaintenance.create).not.toHaveBeenCalled();
    },
  );

  it('rejects stale assignments even if the room has become free', async () => {
    const assignments = [{ sessionId: 42, roomId: null }];
    await expect(create(5, { ...plan, assignments }, actor)).rejects.toMatchObject({
      statusCode: 409,
    });
    expect(db.roomMaintenance.create).not.toHaveBeenCalled();
  });

  it('saves the checked time range when the room is free', async () => {
    await expect(create(5, plan, actor)).resolves.toEqual({ id: 15 });
    expect(db.roomMaintenance.create).toHaveBeenCalledWith({
      data: {
        roomId: 5,
        startAt: new Date(range.startAt),
        endAt: new Date(range.endAt),
        reason: plan.reason,
        actorId: actor.id,
      },
    });
  });
});
