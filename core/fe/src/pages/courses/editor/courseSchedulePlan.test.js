import dayjs from 'dayjs';
import { describe, expect, it } from 'vitest';
import { courseSchedulePlan, previewClassSessions } from './classEditorValues';

const now = Date.parse('2026-12-01T00:00:00+07:00');
const startsOn = dayjs('2026-12-07');
const slot = (dayOfWeek) => ({
  dayOfWeek,
  hours: [dayjs('2000-01-01T08:00'), dayjs('2000-01-01T09:00')],
});

describe('lịch theo số buổi của bộ môn', () => {
  it.each([
    [8, [1], 8, '2027-01-25'],
    [8, [1, 4], 4, '2026-12-31'],
    [8, [1, 3, 5], 3, '2026-12-23'],
    [1, [0], 1, '2026-12-13'],
    [6, [4, 2], 3, '2026-12-24'],
  ])('%i buổi theo lịch %j', (total, days, weeks, last) => {
    const weeklySchedule = days.map(slot);
    const plan = courseSchedulePlan({ startsOn, weeklySchedule, total }, now);
    expect(plan.weeks).toBe(weeks);
    expect(plan.endsOn.format('YYYY-MM-DD')).toBe(last);
    expect(
      previewClassSessions({ startsOn, weeklySchedule, endsOn: plan.endsOn }, now),
    ).toHaveLength(total);
  });

  it('xóa ngày kết thúc khi thiếu khung giờ', () => {
    expect(
      courseSchedulePlan({ startsOn, total: 8, weeklySchedule: [slot(1), {}] }, now),
    ).toBeNull();
  });
  it('không tạo thừa buổi nếu ngày cuối có hai khung giờ', () => {
    const late = slot(1);
    late.hours = late.hours.map((t) => t.add(2, 'hour'));
    expect(
      courseSchedulePlan({ startsOn, total: 3, weeklySchedule: [slot(1), late] }, now).error,
    ).toContain('vượt');
  });
});
