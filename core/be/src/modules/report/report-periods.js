import { SETTING_KEYS } from '@scms/shared';
import { ApiError } from '../../common/errors/api-error.js';
import { vietnamDate } from '../../common/utils/vietnam-date.js';
import { TIME } from '../../constants/index.js';
import { settingService } from '../setting/setting.service.js';

const DAYS_PER_WEEK = 7;
const MONTHS_PER_QUARTER = 3;
const MONTHS_PER_YEAR = 12;
const DATE_LENGTH = 10;
const YEAR_LENGTH = 4;
const PAD_LENGTH = 2;
const pad = (n) => String(n).padStart(PAD_LENGTH, '0');
const midnightUtc = (date) => new Date(`${date}T00:00:00Z`);
const midnightVietnam = (date) => new Date(`${date}T00:00:00+07:00`);
const dateKey = (date) => date.toISOString().slice(0, DATE_LENGTH);

/** Khóa ngày/tuần/tháng/quý/năm theo lịch Việt Nam. Tuần bắt đầu vào thứ Hai. */
export const periodKey = (value, group = 'day') => {
  const date = typeof value === 'string' ? value : vietnamDate(value);
  const local = midnightUtc(date);
  const year = local.getUTCFullYear();
  const month = local.getUTCMonth() + 1;
  const mondayOffset = (local.getUTCDay() + DAYS_PER_WEEK - 1) % DAYS_PER_WEEK;
  const monday = new Date(local.getTime() - mondayOffset * TIME.MS_PER_DAY);
  return {
    day: date,
    week: dateKey(monday),
    month: date.slice(0, date.lastIndexOf('-')),
    quarter: `${year}-Q${Math.ceil(month / MONTHS_PER_QUARTER)}`,
    year: String(year),
  }[group];
};

/** Biên truy vấn gồm cả ngày kết thúc theo múi giờ Việt Nam. */
export const reportRange = ({ from, to }) => ({
  gte: midnightVietnam(from),
  lt: new Date(midnightVietnam(to).getTime() + TIME.MS_PER_DAY),
});

/** Áp dụng giới hạn khoảng ngày từ cấu hình cho cả dashboard và tệp xuất. */
export const assertReportRange = async (query) => {
  const { gte, lt } = reportRange(query);
  if (gte >= lt) throw ApiError.badRequest('Khoảng báo cáo không hợp lệ');
  const limits = await settingService.getValue(SETTING_KEYS.REPORT_MAX_DAYS_BY_GROUP);
  const max = limits?.[query.groupBy ?? 'day'];
  if (!Number.isInteger(max) || max <= 0)
    throw ApiError.businessRule('Cấu hình khoảng báo cáo không hợp lệ');
  if ((lt - gte) / TIME.MS_PER_DAY > max)
    throw ApiError.badRequest(`Khoảng báo cáo tối đa ${max} ngày cho nhóm đã chọn`);
};

/** Kỳ so sánh liền trước với cùng số ngày và bộ lọc. */
export const previousRange = (query) => {
  const { from, to } = query;
  const start = midnightUtc(from).getTime();
  const length = midnightUtc(to).getTime() - start + TIME.MS_PER_DAY;
  return {
    ...query,
    from: dateKey(new Date(start - length)),
    to: dateKey(new Date(start - TIME.MS_PER_DAY)),
  };
};

/** Tạo đủ kỳ, kể cả kỳ không có giao dịch. */
export const periodKeys = ({ from, to, groupBy }) => {
  const keys = new Set();
  const end = midnightUtc(to).getTime();
  for (let day = midnightUtc(from).getTime(); day <= end; day += TIME.MS_PER_DAY) {
    keys.add(periodKey(dateKey(new Date(day)), groupBy));
  }
  return [...keys];
};

function nextPeriod(start, group) {
  if (group === 'day' || group === 'week')
    return new Date(start.getTime() + (group === 'week' ? DAYS_PER_WEEK : 1) * TIME.MS_PER_DAY);
  const d = midnightUtc(vietnamDate(start));
  const months = { month: 1, quarter: MONTHS_PER_QUARTER, year: MONTHS_PER_YEAR };
  d.setUTCMonth(d.getUTCMonth() + months[group]);
  return midnightVietnam(dateKey(d));
}

/** Biên kỳ dùng cho đếm hội viên/đăng ký, cắt theo khoảng lọc. */
export const bucketRanges = (query) =>
  periodKeys(query).map((key) => {
    const group = query.groupBy ?? 'day';
    const makeStart = {
      day: () => key,
      week: () => key,
      month: () => `${key}-01`,
      quarter: () =>
        `${key.slice(0, YEAR_LENGTH)}-${pad((Number(key.at(-1)) - 1) * MONTHS_PER_QUARTER + 1)}-01`,
      year: () => `${key}-01-01`,
    };
    const natural = midnightVietnam(makeStart[group]());
    const end = nextPeriod(natural, group);
    const range = reportRange(query);
    return {
      key,
      start: new Date(Math.max(natural.getTime(), range.gte.getTime())),
      end: new Date(Math.min(end.getTime(), range.lt.getTime())),
    };
  });
