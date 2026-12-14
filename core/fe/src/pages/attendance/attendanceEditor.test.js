import { describe, expect, it } from 'vitest';
import { ATTENDANCE_STATUS as STATUS } from '@/constants/attendance';
import { CLASS_STATUS, SESSION_STATUS } from '@/constants/schedule';
import { attendanceAccess, attendanceEntries } from './attendanceEditor';

const session = {
  startAt: '2030-01-01T01:00:00.000Z',
  endAt: '2030-01-01T02:00:00.000Z',
  status: SESSION_STATUS.SCHEDULED,
  gymClass: { status: CLASS_STATUS.OPEN },
};

describe('Điểm danh từ lịch trung tâm', () => {
  it('opens editing at the start and locks it at the end unless the server grants more time', () => {
    const start = Date.parse(session.startAt);
    const end = Date.parse(session.endAt);
    expect(attendanceAccess(session, start - 1).editable).toBeUndefined();
    expect(attendanceAccess(session, start).editable).toBe(true);
    expect(attendanceAccess(session, end).locked).toBe(true);
    expect(
      attendanceAccess({ ...session, attendanceUnlockedUntil: '2030-01-01T03:00:00.000Z' }, end)
        .editable,
    ).toBe(true);
    expect(
      attendanceAccess({ ...session, gymClass: { status: CLASS_STATUS.CANCELLED } }, start)
        .editable,
    ).toBeUndefined();
  });

  it('sends only changed attendance entries from the session roster', () => {
    const roster = [1, 2, 3, 4].map((id) => ({ member: { id } }));
    const recorded = { 1: STATUS.PRESENT, 2: STATUS.EXCUSED };
    const changes = { 1: STATUS.PRESENT, 2: STATUS.PRESENT, 3: STATUS.ABSENT, 9: STATUS.ABSENT };
    expect(attendanceEntries(roster, recorded, changes)).toEqual([
      { memberId: 2, status: STATUS.PRESENT },
      { memberId: 3, status: STATUS.ABSENT },
    ]);
  });
});
