import { Enums } from '../../config/db.js';
import { TIME } from '../../constants/index.js';

const dayFrom = (value) => new Date(`${value}T00:00:00+07:00`);
const DAYS_PER_WEEK = 7;
const FIRST_WEEKDAY_INDEX = 1;
const ISO_DATE_LENGTH = 10;
const MONTHS_PER_QUARTER = 3;
const keyForWeek = (day) => {
  const local = new Date(`${day}T00:00:00Z`);
  const mondayOffset = (local.getUTCDay() + DAYS_PER_WEEK - FIRST_WEEKDAY_INDEX) % DAYS_PER_WEEK;
  local.setUTCDate(local.getUTCDate() - mondayOffset);
  return local.toISOString().slice(0, ISO_DATE_LENGTH);
};
const keyFor = (date, groupBy) => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME.VIETNAM_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  const day = `${values.year}-${values.month}-${values.day}`;
  const keys = {
    day,
    year: values.year,
    month: `${values.year}-${values.month}`,
    quarter: `${values.year}-Q${Math.ceil(Number(values.month) / MONTHS_PER_QUARTER)}`,
    week: keyForWeek(day),
  };
  return keys[groupBy];
};

/** Tạo khóa kỳ theo timezone Việt Nam, tuần bắt đầu thứ Hai. */
const getRow = (rows, key) => {
  const row = rows.get(key) ?? { period: key, received: 0, refunded: 0 };
  rows.set(key, row);
  return row;
};

const addPayments = (payments, groupBy, rows) => {
  const receivedByInvoice = new Map();
  for (const payment of payments) {
    if (payment.provider === Enums.PaymentProvider.CREDIT) continue;
    const key = keyFor(payment.paidAt, groupBy);
    const row = getRow(rows, key);
    row.received += payment.receivedAmount;
    receivedByInvoice.set(
      payment.invoiceId,
      (receivedByInvoice.get(payment.invoiceId) ?? 0) + payment.receivedAmount,
    );
  }
  return receivedByInvoice;
};

const addRefunds = (refunds, receivedByInvoice, groupBy, rows) => {
  const refundByInvoice = new Map();
  for (const refund of refunds) {
    const invoiceId = refund.invoiceId;
    const received = receivedByInvoice.get(invoiceId) ?? 0;
    const alreadyRefunded = refundByInvoice.get(invoiceId) ?? 0;
    const amount = Math.min(refund.amount, Math.max(0, received - alreadyRefunded));
    if (!amount) continue;
    refundByInvoice.set(invoiceId, alreadyRefunded + amount);
    const key = keyFor(refund.invoice.paidAt, groupBy);
    const row = getRow(rows, key);
    row.refunded += amount;
  }
};

/** Gộp tiền thu và hoàn theo kỳ, giới hạn hoàn tối đa bằng tổng tiền đã thu. */
export const groupReportRows = (payments, refunds, groupBy) => {
  const rows = new Map();
  const receivedByInvoice = addPayments(payments, groupBy, rows);
  addRefunds(refunds, receivedByInvoice, groupBy, rows);
  return [...rows.values()]
    .sort((a, b) => a.period.localeCompare(b.period))
    .map((row) => ({
      ...row,
      net: row.received - row.refunded,
    }));
};

/** Chuyển ngày kết thúc bao gồm thành mốc kết thúc loại trừ cho truy vấn. */
export const reportRange = (from, to) => {
  const start = dayFrom(from);
  const end = new Date(dayFrom(to).getTime() + TIME.MS_PER_DAY);
  return { start, end };
};
