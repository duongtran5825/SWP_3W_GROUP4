import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../config/db.js', () => ({
  Enums: {
    UserStatus: { ACTIVE: 'ACTIVE' },
    SessionStatus: { SCHEDULED: 'SCHEDULED' },
    ClassStatus: { CANCELLED: 'CANCELLED' },
  },
}));

const { buildSessions, assertSessionCount } = await import('./class-schedule.service.js');

const schedule = {
  startsOn: '2025-01-05',
  endsOn: '2025-01-12',
  weeklySchedule: [{ dayOfWeek: 0, startTime: '10:00', endTime: '11:00' }],
  registrationEndAt: '2025-01-11T12:00:00+07:00',
};

describe('buildSessions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates future weekly sessions using Vietnam local time', () => {
    const sessions = buildSessions(schedule, new Date('2025-01-01T00:00:00.000Z'));

    expect(sessions.map(({ startAt }) => startAt.toISOString())).toEqual([
      '2025-01-05T03:00:00.000Z',
      '2025-01-12T03:00:00.000Z',
    ]);
  });

  it('rejects overlapping sessions within the same class', () => {
    const input = {
      ...schedule,
      weeklySchedule: [
        { dayOfWeek: 0, startTime: '10:00', endTime: '11:00' },
        { dayOfWeek: 0, startTime: '10:30', endTime: '11:30' },
      ],
    };

    expect(() => buildSessions(input, new Date('2025-01-01T00:00:00.000Z'))).toThrow(
      'Các buổi trong lớp bị trùng nhau',
    );
  });
});

describe('số buổi của bộ môn', () => {
  it('chỉ chấp nhận đúng số buổi cấu hình', () => {
    expect(() => assertSessionCount(8, Array(8))).not.toThrow();
    expect(() => assertSessionCount(8, Array(6))).toThrow('đúng 8 buổi');
    expect(() => assertSessionCount(8, Array(9))).toThrow('đúng 8 buổi');
    expect(() => assertSessionCount(null, Array(8))).toThrow('cấu hình');
  });
});
