import { describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  assertScheduleChange: vi.fn(),
  queueClassEvent: vi.fn(),
  refreshCancellationExceptions: vi.fn(),
}));

vi.mock('../../config/db.js', () => ({
  Enums: {
    SessionStatus: { SCHEDULED: 'SCHEDULED', CANCELLED: 'CANCELLED' },
    NotificationKind: { CLASS_CHANGED: 'CLASS_CHANGED' },
  },
}));
vi.mock('./class-schedule-change-policy.service.js', () => ({
  assertScheduleChange: mocks.assertScheduleChange,
}));
vi.mock('./class-event.service.js', () => ({ queueClassEvent: mocks.queueClassEvent }));
vi.mock('./class-exception.service.js', () => ({
  refreshCancellationExceptions: mocks.refreshCancellationExceptions,
}));

const { planChanges } = await import('./class-session-sync.service.js');

describe('planChanges', () => {
  it('cancels removed sessions, adds new ones, and updates inherited resources', () => {
    const old = { id: 8, roomId: 2, coachId: 4 };
    const first = {
      id: 1,
      status: 'SCHEDULED',
      startAt: new Date('2025-01-05T03:00:00.000Z'),
      endAt: new Date('2025-01-05T04:00:00.000Z'),
      roomId: 2,
      coachId: 4,
    };
    const removed = {
      id: 2,
      status: 'SCHEDULED',
      startAt: new Date('2025-01-12T03:00:00.000Z'),
      endAt: new Date('2025-01-12T04:00:00.000Z'),
      roomId: 2,
      coachId: 4,
    };
    const next = {
      startAt: new Date('2025-01-19T03:00:00.000Z'),
      endAt: new Date('2025-01-19T04:00:00.000Z'),
    };

    const plan = planChanges({
      future: [first, removed],
      origins: new Map(),
      template: [{ ...first, endAt: new Date('2025-01-05T04:30:00.000Z') }, next],
      old,
      snapshots: { roomId: 3, coachId: 5, roomName: 'Studio', coachName: 'Minh Anh' },
    });

    expect(plan.cancel).toEqual([removed]);
    expect(plan.create).toEqual([next]);
    expect(plan.updates).toEqual([
      {
        session: first,
        patch: {
          roomId: 3,
          roomName: 'Studio',
          coachId: 5,
          coachName: 'Minh Anh',
          endAt: new Date('2025-01-05T04:30:00.000Z'),
        },
      },
    ]);
  });

  it('preserves a separately rescheduled session at its original weekly slot', () => {
    const session = {
      id: 7,
      status: 'SCHEDULED',
      startAt: new Date('2025-01-05T05:00:00.000Z'),
      endAt: new Date('2025-01-05T06:00:00.000Z'),
      rescheduledAt: new Date('2025-01-04T00:00:00.000Z'),
      roomId: 2,
      coachId: 4,
    };
    const originalStart = new Date('2025-01-05T03:00:00.000Z').getTime();

    const plan = planChanges({
      future: [session],
      origins: new Map([[session.id, originalStart]]),
      template: [
        {
          startAt: new Date(originalStart),
          endAt: new Date('2025-01-05T04:30:00.000Z'),
        },
      ],
      old: { id: 8, roomId: 2, coachId: 4 },
      snapshots: { roomId: 2, coachId: 4, roomName: 'Studio', coachName: 'Minh Anh' },
    });

    expect(plan.cancel).toEqual([]);
    expect(plan.create).toEqual([]);
    expect(plan.updates).toEqual([]);
  });
});
