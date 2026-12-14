import { setTimeout as delay } from 'node:timers/promises';
import { StatusCodes } from 'http-status-codes';
import { z } from 'zod';
import { ApiError } from '../../common/errors/api-error.js';
import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';
import { PAYMENT_LIMITS, TIME, VALIDATION } from '../../constants/index.js';
import { wholeSecond } from '../payment/course-payment-window.service.js';
import { formatSepayTime, parseSepayTime } from '../payment/sepay-time.js';

const RANGE_PARTS = 2;
const amount = z
  .union([
    z.number(),
    z
      .string()
      .regex(/^\d+(?:\.\d+)?$/u)
      .transform(Number),
  ])
  .pipe(z.int32().nonnegative());
const transaction = z.object({
  id: z
    .union([
      z.string().trim().min(1).max(VALIDATION.PAYMENT_REFERENCE_MAX_LENGTH),
      z.int().positive(),
    ])
    .transform(String),
  bank_brand_name: z.string().nullish(),
  sub_account: z.string().trim().nullish(),
  account_number: z.string().trim().min(1),
  transaction_date: z.string(),
  amount_in: amount,
  amount_out: amount,
  code: z.string().nullish(),
  transaction_content: z.string().nullish(),
  reference_number: z.string().nullish(),
});
const success = z.object({
  status: z.literal(StatusCodes.OK).optional(),
  error: z.null().optional(),
  messages: z.object({ success: z.literal(true).optional() }).optional(),
});
const listResponse = success.extend({ transactions: z.array(transaction) });
const countResponse = success.extend({ count_transactions: z.int().nonnegative() });
const providerError = () => ApiError.businessRule('Không lấy được giao dịch từ SePay, thử lại sau');

const fetchSepay = async (url, schema) => {
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${env.SEPAY_API_TOKEN}` },
    signal: AbortSignal.timeout(PAYMENT_LIMITS.SYNC_TIMEOUT_MS),
  }).catch(() => null);
  const body = response?.ok ? await response.json().catch(() => null) : null;
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    logger.warn({ status: response?.status }, 'SePay không trả dữ liệu giao dịch hợp lệ');
    throw providerError();
  }
  return parsed.data;
};

const createQuery = (account) => {
  let nextRequestAt = 0;
  return async (operation, from, to, schema) => {
    const url = new URL(`${env.SEPAY_API_BASE_URL.replace(/\/+$/u, '')}/transactions/${operation}`);
    url.search = new URLSearchParams({
      account_number: account,
      transaction_date_min: formatSepayTime(from),
      transaction_date_max: formatSepayTime(to),
    }).toString();
    if (operation === 'list') url.searchParams.set('limit', String(PAYMENT_LIMITS.SYNC_PAGE_LIMIT));

    const wait = nextRequestAt - Date.now();
    if (wait > 0) await delay(wait);
    nextRequestAt = Date.now() + PAYMENT_LIMITS.SYNC_REQUEST_INTERVAL_MS;
    return fetchSepay(url, schema);
  };
};

const collectTransactions = async (query, account, from, to) => {
  const { transactions } = await query('list', from, to, listResponse);
  for (const item of transactions) {
    const timestamp = parseSepayTime(item.transaction_date)?.getTime();
    if (
      item.account_number !== account ||
      timestamp === undefined ||
      timestamp < from ||
      timestamp > to
    )
      throw providerError();
  }
  if (transactions.length < PAYMENT_LIMITS.SYNC_PAGE_LIMIT) return transactions;
  if (from === to) {
    const { count_transactions: count } = await query('count', from, to, countResponse);
    if (count === new Set(transactions.map(({ id }) => id)).size) return transactions;
    throw ApiError.businessRule(
      'SePay không trả đủ giao dịch trong cùng một giây; cần đối chiếu sao kê',
    );
  }

  // API v1 giới hạn bản ghi mới nhất. Chia theo giây để lấy cả giao dịch cũ khi chạm giới hạn.
  const middle = wholeSecond(from + (to - from) / RANGE_PARTS);
  const first = await collectTransactions(query, account, from, middle);
  const second = await collectTransactions(query, account, middle + TIME.MS_PER_SECOND, to);
  return [...first, ...second];
};

/** Đọc hết khoảng thời gian và xác minh tài khoản, thời điểm trước khi ghi nhận tiền. */
export const listSepayTransactions = async ({ from, to }, account) => {
  const transactions = await collectTransactions(
    createQuery(account),
    account,
    wholeSecond(from),
    wholeSecond(to),
  );
  const byId = new Map(transactions.map((item) => [item.id, item]));
  return [...byId.values()].sort(
    (a, b) =>
      a.transaction_date.localeCompare(b.transaction_date) ||
      a.id.localeCompare(b.id, 'en', { numeric: true }),
  );
};
