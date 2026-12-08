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
