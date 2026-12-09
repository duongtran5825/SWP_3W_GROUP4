import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { VIETNAM_TIME_ZONE } from '@/constants';
import { SCHEDULE_UI } from '@/constants/schedule';

dayjs.extend(utc);
dayjs.extend(timezone);

/** Giữ wall time Việt Nam, không lấy offset của máy người dùng. */
export const vietnamInput = (value) => dayjs(value).tz(VIETNAM_TIME_ZONE);

/** Chuẩn hóa về đầu ngày theo múi giờ Việt Nam để so khớp ô lịch. */
export const vietnamCalendarDate = (value = dayjs()) => vietnamInput(value).startOf('day');

/** Ngày thứ Hai đầu tuần Việt Nam, kể cả Chủ nhật hoặc thời điểm sát UTC midnight. */
export const vietnamWeekStart = (value = dayjs()) => {
  const local = value.tz(VIETNAM_TIME_ZONE);
  const offset = (local.day() + SCHEDULE_UI.LAST_WEEKDAY) % SCHEDULE_UI.DAYS_PER_WEEK;
  return local.subtract(offset, 'day').startOf('day');
};
