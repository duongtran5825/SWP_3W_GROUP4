import { describe, it, expect } from 'vitest';
import dayjs from 'dayjs';
import { reportParams, percent, occupancy, presetRange, defaultGrouping } from './reportValues';
const dates = [dayjs('2026-12-01'), dayjs('2026-12-13')];
const filters = { compare: true, groupBy: 'week', classId: 2, coachId: 7, subjectId: 4 };
describe('Bộ lọc theo hợp đồng báo cáo', () => {
  it('không gửi tham số doanh thu sang tổng kết', () => {
    expect(reportParams('courses', dates, filters)).toEqual({
      from: '2026-12-01',
      to: '2026-12-13',
      coachId: 7,
      subjectId: 4,
    });
  });
  it('chỉ so kỳ trước khi xem doanh thu', () => {
    expect(reportParams('revenue', dates, filters).compare).toBe('previous');
    expect(reportParams('members', dates, filters).compare).toBeUndefined();
  });
  it('phân biệt tỷ lệ bằng 0 và không có mẫu số', () => {
    expect(percent(null)).toBe('—');
    expect(occupancy({ seats: 0, occupancyPercent: 0 })).toBe('—');
    expect(occupancy({ seats: 10, occupancyPercent: 0 })).toBe('0%');
  });
});

describe('Khoảng báo cáo nhanh', () => {
  const today = dayjs('2026-12-15');
  it.each(['7', '30', '90'])('tính đủ %s ngày gồm hôm nay', (key) => {
    const [from, to] = presetRange(key, today);
    expect(to.diff(from, 'day') + 1).toBe(Number(key));
    expect(to.isSame(today, 'day')).toBe(true);
  });
  it('chuyển sang nhóm tháng khi xem cả năm', () => {
    const range = presetRange('year', today);
    expect(range[0].format('YYYY-MM-DD')).toBe('2026-01-01');
    expect(defaultGrouping(range)).toBe('month');
  });
  it('chỉ lọc gói tập ở tab doanh thu', () => {
    const byPlan = { groupBy: 'day', planId: 2 };
    expect(reportParams('revenue', dates, byPlan).planId).toBe(2);
    expect(reportParams('members', dates, byPlan)).not.toHaveProperty('planId');
  });
});
