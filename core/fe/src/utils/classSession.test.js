import dayjs from 'dayjs';
import { describe, expect, it } from 'vitest';
import {
  buildSessionReschedulePayload,
  canManageSession,
  extractScheduleConflicts,
  getSessionFormValues,
  isSameSessionSlot,
} from './classSession';

describe('classSession helpers', () => {
  it('allows managing only future SCHEDULED sessions', () => {
    const now = dayjs('2026-05-01T08:00:00+07:00').valueOf();
    expect(
      canManageSession({ status: 'SCHEDULED', startAt: '2026-05-02T09:00:00+07:00' }, now),
    ).toBe(true);
    expect(
      canManageSession({ status: 'SCHEDULED', startAt: '2026-05-01T07:59:00+07:00' }, now),
    ).toBe(false);
    expect(
      canManageSession({ status: 'CANCELLED', startAt: '2026-05-02T09:00:00+07:00' }, now),
    ).toBe(false);
    expect(
      canManageSession({ status: 'COMPLETED', startAt: '2026-05-02T09:00:00+07:00' }, now),
    ).toBe(false);
  });

  it('converts a session to Vietnam timezone form values and back to +07:00 ISO payload', () => {
    const session = {
      startAt: '2026-05-10T02:00:00.000Z',
      endAt: '2026-05-10T03:30:00.000Z',
    };
    const values = getSessionFormValues(session);
    const payload = buildSessionReschedulePayload(values);

    expect(payload).toEqual({
      startAt: '2026-05-10T09:00:00+07:00',
      endAt: '2026-05-10T10:30:00+07:00',
    });
    expect(isSameSessionSlot(session, payload)).toBe(true);
    expect(
      isSameSessionSlot(session, {
        startAt: '2026-05-10T10:00:00+07:00',
        endAt: '2026-05-10T11:30:00+07:00',
      }),
    ).toBe(false);
  });

  it('extracts schedule conflicts safely from API error details', () => {
    const conflicts = [{ memberId: 7, fullName: 'Trần Thị B', className: 'Yoga Sáng' }];
    expect(extractScheduleConflicts({ details: { type: 'SCHEDULE_CONFLICT', conflicts } })).toEqual(
      conflicts,
    );
    expect(extractScheduleConflicts({ details: null })).toEqual([]);
    expect(extractScheduleConflicts(undefined)).toEqual([]);
  });
});
