import dayjs from 'dayjs';
import { VIETNAM_TIME_ZONE } from '@/constants';
export function reportParams(tab, range, filters) {
  const [from, to] = range.map((value) => value.format('YYYY-MM-DD'));
  if (tab === 'courses')
    return { from, to, coachId: filters.coachId, subjectId: filters.subjectId };
  return {
    from,
    to,
    groupBy: filters.groupBy,
    ...(tab === 'revenue' && filters.planId && { planId: filters.planId }),
    classId: filters.classId,
    memberId: filters.memberId,
    compare: tab === 'revenue' && filters.compare ? 'previous' : undefined,
  };
}
export const percent = (value) =>
  !Number.isFinite(value) ? '—' : value.toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + '%';
export const occupancy = (row) => (row.seats ? percent(row.occupancyPercent) : '—');

/** Ngày báo cáo theo giờ trung tâm, không phụ thuộc múi giờ thiết bị. */
export const reportToday = () =>
  dayjs(new Date().toLocaleDateString('sv-SE', { timeZone: VIETNAM_TIME_ZONE }));

/** Khoảng ngày bao gồm cả ngày hiện tại. */
export function presetRange(key, today = reportToday()) {
  const start = ['month', 'year'].includes(key)
    ? today.startOf(key)
    : today.subtract(Number(key) - 1, 'day');
  return [start, today];
}

const DAILY_WINDOW = 90;
/** Khoảng dài hơn bộ lọc nhanh 90 ngày được tổng hợp theo tháng. */
export const defaultGrouping = ([from, to]) =>
  to.diff(from, 'day') >= DAILY_WINDOW ? 'month' : 'day';
