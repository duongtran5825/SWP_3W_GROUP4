import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { DATE_FORMATS, DEFAULT_CURRENCY, VIETNAM_TIME_ZONE } from '@/constants';

dayjs.extend(utc);
dayjs.extend(timezone);

/** Định dạng học phí và tiền thanh toán theo đơn vị tiền của hóa đơn. */
export const formatCurrency = (amount, currency = DEFAULT_CURRENCY) => {
  if (amount === null || amount === undefined) return '';

  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: currency || DEFAULT_CURRENCY,
    maximumFractionDigits: 0,
  }).format(amount);
};

/** Định dạng ngày lịch và mốc thời gian theo múi giờ trung tâm. */
export const formatDate = (value, pattern = DATE_FORMATS.DATE) => {
  if (!value) return '';
  const date =
    typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? dayjs.tz(value, VIETNAM_TIME_ZONE)
      : dayjs(value).tz(VIETNAM_TIME_ZONE);
  return date.isValid() ? date.format(pattern) : '';
};

/** Định dạng ngày và giờ theo múi giờ trung tâm. */
export const formatDateTime = (value) => formatDate(value, DATE_FORMATS.DATE_TIME);
