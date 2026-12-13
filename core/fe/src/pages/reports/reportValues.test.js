import { describe, it, expect } from 'vitest';
import dayjs from 'dayjs';
import { reportParams, percent, occupancy } from './reportValues';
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
