export { CLASS_STATUS, ENROLLMENT_STATUS, WAITLIST_STATUS } from './classes';

/** Trạng thái từng buổi học khớp enum SessionStatus trong Prisma. */
export const SESSION_STATUS = Object.freeze({
  SCHEDULED: 'SCHEDULED',
  CANCELLED: 'CANCELLED',
  COMPLETED: 'COMPLETED',
});

/** Hằng số hiển thị và nhịp làm mới lịch/thông báo trên giao diện. */
export const SCHEDULE_UI = Object.freeze({
  OPTION_PAGE_SIZE: 100,
  REFRESH_INTERVAL_MS: 30 * 1000,
  DAYS_PER_WEEK: 7,
  LAST_WEEKDAY: 6,
  MONDAY: 1,
  DATE_PATTERN: 'YYYY-MM-DD',
  DATETIME_PATTERN: 'YYYY-MM-DDTHH:mm:ss',
});

/** Nhãn thứ trong tuần khớp giá trị dayjs.day() (0 = Chủ nhật .. 6 = Thứ 7). */
export const WEEKDAYS = Object.freeze([
  { value: 1, label: 'Thứ 2' },
  { value: 2, label: 'Thứ 3' },
  { value: 3, label: 'Thứ 4' },
  { value: 4, label: 'Thứ 5' },
  { value: 5, label: 'Thứ 6' },
  { value: 6, label: 'Thứ 7' },
  { value: 0, label: 'Chủ nhật' },
]);
