import { MS_PER_DAY } from '@/constants';
import { vietnamInput } from './schedule';

export const ISO_DATE_PATTERN = 'YYYY-MM-DD';
const LAST_7_DAYS_OFFSET = 6;
const LAST_30_DAYS_OFFSET = 29;
const MONTHS_PER_QUARTER = 3;
const PERCENT_MULTIPLIER = 100;
const ROUND_SCALE = 10;

export const REPORT_PRESETS = Object.freeze({
  THIS_MONTH: 'this_month',
  LAST_7_DAYS: 'last_7_days',
  LAST_30_DAYS: 'last_30_days',
  THIS_QUARTER: 'this_quarter',
  THIS_YEAR: 'this_year',
  CUSTOM: 'custom',
});

export const REPORT_PRESET_OPTIONS = Object.freeze([
  { value: REPORT_PRESETS.THIS_MONTH, label: 'Tháng này' },
  { value: REPORT_PRESETS.LAST_7_DAYS, label: '7 ngày qua' },
  { value: REPORT_PRESETS.LAST_30_DAYS, label: '30 ngày qua' },
  { value: REPORT_PRESETS.THIS_QUARTER, label: 'Quý này' },
  { value: REPORT_PRESETS.THIS_YEAR, label: 'Năm nay' },
  { value: REPORT_PRESETS.CUSTOM, label: 'Tùy chỉnh' },
]);

export const REPORT_GROUP_OPTIONS = Object.freeze([
  { value: 'day', label: 'Ngày' },
  { value: 'week', label: 'Tuần' },
  { value: 'month', label: 'Tháng' },
  { value: 'quarter', label: 'Quý' },
  { value: 'year', label: 'Năm' },
]);

export const REPORT_EXPORT_FORMATS = Object.freeze([
  { value: 'xlsx', label: 'XLSX' },
  { value: 'csv', label: 'CSV' },
  { value: 'pdf', label: 'PDF' },
]);

export const REPORT_DEFAULT_MAX_DAYS = Object.freeze({
  day: 92,
  week: 366,
  month: 1827,
  quarter: 1827,
  year: 1827,
});

/** Trả về khoảng ngày YYYY-MM-DD theo múi giờ Việt Nam và nhóm kỳ mặc định cho preset. */
export const getPresetRange = (preset, now = new Date()) => {
  const today = vietnamInput(now).startOf('day');
  const to = today.format(ISO_DATE_PATTERN);

  if (preset === REPORT_PRESETS.LAST_7_DAYS) {
    return {
      from: today.subtract(LAST_7_DAYS_OFFSET, 'day').format(ISO_DATE_PATTERN),
      to,
      defaultGroupBy: 'day',
    };
  }
  if (preset === REPORT_PRESETS.LAST_30_DAYS) {
    return {
      from: today.subtract(LAST_30_DAYS_OFFSET, 'day').format(ISO_DATE_PATTERN),
      to,
      defaultGroupBy: 'day',
    };
  }
  if (preset === REPORT_PRESETS.THIS_QUARTER) {
    const quarterStartMonth = Math.floor(today.month() / MONTHS_PER_QUARTER) * MONTHS_PER_QUARTER;
    return {
      from: today.month(quarterStartMonth).startOf('month').format(ISO_DATE_PATTERN),
      to,
      defaultGroupBy: 'month',
    };
  }
  if (preset === REPORT_PRESETS.THIS_YEAR) {
    return { from: today.startOf('year').format(ISO_DATE_PATTERN), to, defaultGroupBy: 'month' };
  }
  return { from: today.startOf('month').format(ISO_DATE_PATTERN), to, defaultGroupBy: 'day' };
};

/** Tạo bộ lọc mặc định ban đầu cho màn báo cáo trung tâm. */
export const createInitialReportFilter = (now = new Date()) => {
  const { from, to, defaultGroupBy } = getPresetRange(REPORT_PRESETS.THIS_MONTH, now);
  return {
    preset: REPORT_PRESETS.THIS_MONTH,
    from,
    to,
    groupBy: defaultGroupBy,
    compare: true,
  };
};

/** Đếm số ngày bao gồm cả ngày đầu và ngày cuối theo lịch Việt Nam. */
export const countInclusiveDays = (from, to) => {
  if (!from || !to) return 0;
  const start = vietnamInput(`${from}T00:00:00+07:00`);
  const end = vietnamInput(`${to}T00:00:00+07:00`);
  if (!start.isValid() || !end.isValid() || end.isBefore(start)) return 0;
  return Math.round((end.valueOf() - start.valueOf()) / MS_PER_DAY) + 1;
};

/** Kiểm tra khoảng ngày và giới hạn ngày theo nhóm kỳ trước khi gọi API. */
export const validateReportFilter = (
  { from, to, groupBy },
  maxDaysMap = REPORT_DEFAULT_MAX_DAYS,
) => {
  const days = countInclusiveDays(from, to);
  if (!days) return 'Ngày bắt đầu phải nhỏ hơn hoặc bằng ngày kết thúc.';
  const limit = maxDaysMap?.[groupBy] ?? REPORT_DEFAULT_MAX_DAYS[groupBy];
  if (limit && days > limit) {
    return `Khoảng thời gian (${days} ngày) vượt giới hạn tối đa ${limit} ngày của nhóm đã chọn.`;
  }
  return null;
};

/** Chuẩn hóa query params cho GET /reports/dashboard; bỏ compare khi đang tắt. */
export const buildReportQueryParams = ({ from, to, groupBy, compare }) => ({
  from,
  to,
  groupBy: groupBy || 'day',
  ...(compare ? { compare: 'previous' } : {}),
});

/** Chuẩn hóa query params cho GET /reports/export theo schema backend. */
export const buildReportExportParams = ({ from, to, groupBy, compare, format }) => ({
  ...buildReportQueryParams({ from, to, groupBy, compare }),
  format: format || 'xlsx',
});

/** Tạo tên tệp xuất báo cáo doanh thu dự phòng khi header không trả về filename. */
export const buildReportFileName = ({ from, to, format }) =>
  `revenue-${from}-${to}.${format || 'xlsx'}`;

/** Định dạng phần trăm thay đổi so với kỳ trước; trả '—' khi kỳ trước bằng 0 hoặc không có. */
export const formatCompareChange = (changePercent) => {
  if (changePercent === null || changePercent === undefined || changePercent === '') return '—';
  const numeric = Number(changePercent);
  if (!Number.isFinite(numeric)) return '—';
  const rounded = Math.round(numeric * ROUND_SCALE) / ROUND_SCALE;
  const prefix = rounded > 0 ? '+' : '';
  return `${prefix}${rounded}%`;
};

const toNullableNumber = (value) => (value === null || value === undefined ? null : Number(value));

const computeComparePercent = (current, previous) => {
  if (!previous) return null;
  return ((current - previous) / Math.abs(previous)) * PERCENT_MULTIPLIER;
};

const pickFirstArray = (obj, keys) => {
  const foundKey = keys.find((key) => Array.isArray(obj?.[key]));
  return foundKey ? obj[foundKey] : [];
};

const normalizeTotals = (item) => {
  const received = Number(item?.received ?? 0);
  const refunded = Number(item?.refunded ?? 0);
  const net = Number(item?.net ?? received - refunded);
  const previousNet = toNullableNumber(item?.previousNet);
  const changePercent = item?.changePercent ?? computeComparePercent(net, previousNet);
  return { received, refunded, net, previousNet, changePercent };
};

const normalizeReportRow = (row, index) => ({
  key: String(row?.period ?? row?.key ?? index),
  period: row?.period || row?.label || '—',
  ...normalizeTotals(row),
});

/** Chuẩn hóa payload báo cáo dashboard để tương thích cả response tổng hợp và phân kỳ. */
export const normalizeDashboardReport = (payload) => {
  const raw = payload?.data ?? payload ?? {};
  const summarySource = raw.summary ?? raw;
  const rows = pickFirstArray(raw, ['rows', 'periods', 'series', 'items']).map(normalizeReportRow);
  const breakdown = pickFirstArray(raw, ['breakdown', 'bySubject', 'byCategory']);

  return {
    summary: normalizeTotals(summarySource),
    rows,
    breakdown,
  };
};
