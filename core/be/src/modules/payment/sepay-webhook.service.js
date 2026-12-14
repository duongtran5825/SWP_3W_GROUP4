import { withScheduleTransaction } from '../../common/utils/schedule-transaction.js';
import { checkCourseTransfer } from './sepay-course-policy.service.js';
import { matchesSepayAccount } from './sepay-bank.js';
import { SETTING_KEYS } from '@scms/shared';
import { Enums, prisma } from '../../config/db.js';
import { PRISMA_ERROR, SEPAY } from '../../constants/index.js';
import * as settingService from '../setting/setting.service.js';
import { buildWebhookNotices } from '../reconciliation/payment-notices.js';
import { sendNotices } from '../reconciliation/payment-notify.service.js';
import { findManualPaymentForTransfer } from './sepay-manual-match.service.js';
import {
  openCase,
  openOrRefreshOverpaidCase,
  openOrRefreshTopupCase,
} from '../reconciliation/reconciliation-case.service.js';
import { applyTransfer, lockInvoice, PAYMENT_OUTCOME } from './payment-apply.service.js';

const { ReconciliationReason: REASON, WebhookLogStatus: LOG } = Enums;
const MAX_INVOICE_CODE_LENGTH = 50;
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const findWebhookLog = (db, id) =>
  db.paymentWebhookLog.findUnique({ where: { providerTransactionId: id } });

const isConcurrentReplay = async (error, id) =>
  error?.code === PRISMA_ERROR.UNIQUE_VIOLATION && Boolean(await findWebhookLog(prisma, id));

/** Only accept a single configured invoice code; fall back to the original bank memo. */
export const extractInvoiceCode = ({ code, content }, prefix) => {
  const normalized = prefix.replace(/[-_]/g, '');
  if (!normalized) return null;
  const pattern = `(?:${escapeRegex(prefix)}|${escapeRegex(normalized)})(\\d+)`;
  const recognized = typeof code === 'string' ? code.trim() : '';
  const matches = [...(content ?? '').matchAll(new RegExp(pattern, 'gi'))];
  const exact = recognized.match(new RegExp(`^${pattern}$`, 'i'));
  if (exact) matches.push(exact);
  const candidates = new Set(matches.map((match) => prefix + match[1]));
  const [candidate] = candidates;
  return candidates.size === 1 && candidate.length <= MAX_INVOICE_CODE_LENGTH ? candidate : null;
};

const writeLog = (tx, payload, { status, reason, invoiceCode, invoiceId }) =>
  tx.paymentWebhookLog.create({
    data: {
      providerTransactionId: payload.id,
      invoiceCode,
      transferType: payload.transferType,
      transferAmount: payload.transferAmount,
      status,
      reason,
      payload,
      invoiceId,
    },
  });

/** Lý do không tự ghi nhận được; null nghĩa là hoá đơn đang chờ và nhận tiền được. */
const classify = (invoice) => {
  if (invoice.status === Enums.InvoiceStatus.PAID)
    return { reason: REASON.DUPLICATE_TRANSFER, note: 'Hoá đơn đã thanh toán, nhận thêm tiền' };
  if (invoice.channel !== Enums.InvoiceChannel.ONLINE)
    return { reason: REASON.NO_MATCH, note: 'Hoá đơn không thuộc kênh online' };
  if (invoice.status !== Enums.InvoiceStatus.PENDING)
    return { reason: REASON.LATE, note: `Hoá đơn đã ${invoice.status}, tiền về muộn` };
  return null;
};

/** Ghi log NEEDS_REVIEW và mở phiếu đối soát với lý do tương ứng. */
const toReview = async (tx, payload, { invoiceCode, invoice, reason, note }) => {
  const log = await writeLog(tx, payload, {
    invoiceCode,
    invoiceId: invoice?.id,
    status: LOG.NEEDS_REVIEW,
    reason: note,
  });
  const kase = await openCase(tx, {
    reason,
    webhookLogId: log.id,
    invoiceId: invoice?.id,
    userId: invoice?.userId,
    amount: log.transferAmount,
    note,
  });
  return { log, kase, invoice };
};

const handleTransfer = async (tx, payload, invoice, timing) => {
  const invoiceCode = invoice.code;
  const result = await applyTransfer(tx, invoice, {
    amount: payload.transferAmount,
    provider: Enums.PaymentProvider.SEPAY,
    reference: payload.referenceCode?.trim() || payload.id,
    paidAt: timing.paidAt,
    decisionAt: timing.decisionAt,
    meta: { sepayId: payload.id, receivedAt: new Date().toISOString() },
  });
  const settled = result.outcome === PAYMENT_OUTCOME.PAID;
  const log = await writeLog(tx, payload, {
    invoiceCode,
    invoiceId: invoice.id,
    status: settled ? LOG.PROCESSED : LOG.NEEDS_REVIEW,
    reason: settled ? null : `${result.outcome}: đã nhận ${result.received}/${invoice.amount}`,
  });
  let kase = null;
  if (result.outcome === PAYMENT_OUTCOME.UNDERPAID) {
    kase = await openOrRefreshTopupCase(tx, invoice, log);
  } else if (result.outcome === PAYMENT_OUTCOME.OVERPAID) {
    kase = await openOrRefreshOverpaidCase(tx, invoice, log, result.excess);
  }
  return { log, kase, invoice, result };
};

const handle = async (tx, payload, invoiceCode) => {
  // Kiểm tra lại sau khi lấy khóa để callback đồng thời cùng ID không tạo thêm phiếu.
  const existing = await findWebhookLog(tx, payload.id);
  if (existing) return { log: { id: existing.id, status: LOG.DUPLICATE } };
  const invoice = invoiceCode ? await lockInvoice(tx, { code: invoiceCode }) : null;
  const manual = await findManualPaymentForTransfer(tx, payload, invoice);
  if (manual) {
    const log = await writeLog(tx, payload, {
      invoiceCode,
      invoiceId: manual.invoiceId,
      status: LOG.DUPLICATE,
      reason: 'Giao dịch đã được xác nhận thủ công',
    });
    return { log };
  }
  if (!invoice) {
    const note = invoiceCode
      ? `Không có hoá đơn mã ${invoiceCode}`
      : 'Nội dung chuyển khoản không có mã hoá đơn';
    return toReview(tx, payload, { invoiceCode, reason: REASON.NO_MATCH, note });
  }
  const rejection = classify(invoice);
  if (rejection) return toReview(tx, payload, { invoiceCode, invoice, ...rejection });
  const member = await tx.user.findUniqueOrThrow({ where: { id: invoice.userId } });
  if (member.status !== Enums.UserStatus.ACTIVE) {
    const note = 'Tài khoản hội viên đã bị khoá';
    return toReview(tx, payload, { invoiceCode, invoice, reason: REASON.NO_MATCH, note });
  }
  const timing = await checkCourseTransfer(tx, invoice, payload);
  if (timing.rejection) return toReview(tx, payload, { invoiceCode, invoice, ...timing.rejection });
  return handleTransfer(tx, payload, invoice, timing);
};

const logIgnored = (payload, reason) =>
  prisma.paymentWebhookLog.create({
    data: {
      providerTransactionId: payload.id,
      transferType: payload.transferType,
      transferAmount: payload.transferAmount,
      status: LOG.IGNORED,
      reason,
      payload,
    },
  });

/**
 * Xử lý webhook SePay. Luôn trả kết quả (không throw nghiệp vụ) để SePay không gửi lại vô hạn;
 * trường hợp không tự khớp được mở phiếu đối soát. Idempotent theo `id` giao dịch (BR-PAY-04).
 * Thông báo gửi sau commit nên lỗi gửi không làm mất giao dịch (BR-PAY-09).
 * @param {{ id: string, gateway: string, accountNumber: string, transferType: string, transferAmount: number, code?: string|null, content?: string|null, referenceCode?: string|null }} payload
 * @returns {Promise<{ status: string, reason?: string, outcome?: string }>}
 */
export const processSepayWebhook = async (payload) => {
  // SePay có thể gửi mẫu với ID bằng 0. Không ghi nhận tiền hoặc tạo phiếu cho mẫu này.
  if (/^0+$/.test(payload.id)) return { status: LOG.IGNORED };
  const existing = await findWebhookLog(prisma, payload.id);
  if (existing) return { status: LOG.DUPLICATE };
  try {
    if (payload.transferType !== SEPAY.TRANSFER_IN) {
      await logIgnored(payload, 'Giao dịch tiền ra');
      return { status: LOG.IGNORED };
    }
    if (!(await matchesSepayAccount(payload))) {
      await logIgnored(payload, 'Giao dịch không thuộc tài khoản nhận tiền của trung tâm');
      return { status: LOG.IGNORED };
    }
    const prefix = await settingService.getValue(SETTING_KEYS.INVOICE_CODE_PREFIX);
    const handled = await withScheduleTransaction((tx) =>
      handle(tx, payload, extractInvoiceCode(payload, prefix)),
    );
    await sendNotices(buildWebhookNotices(handled));
    return {
      status: handled.log.status,
      reason: handled.kase?.reason,
      outcome: handled.result?.outcome,
    };
  } catch (err) {
    // Hai webhook cùng id đến song song: bên đến sau thua unique, coi như đã xử lý.
    if (await isConcurrentReplay(err, payload.id)) return { status: LOG.DUPLICATE };
    throw err;
  }
};
