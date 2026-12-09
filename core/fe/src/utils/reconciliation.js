import { formatCurrency } from './format';

export const RECONCILIATION_STATUS = Object.freeze({
  OPEN: 'OPEN',
  WAITING_MEMBER: 'WAITING_MEMBER',
  WAITING_TOPUP: 'WAITING_TOPUP',
  REFUND_PENDING: 'REFUND_PENDING',
  MATCHED: 'MATCHED',
  REFUNDED: 'REFUNDED',
  REJECTED: 'REJECTED',
  IGNORED: 'IGNORED',
});

export const RECONCILIATION_REASON = Object.freeze({
  SCHEDULE_CONFLICT: 'SCHEDULE_CONFLICT',
  NO_MATCH: 'NO_MATCH',
  UNDERPAID: 'UNDERPAID',
  OVERPAID: 'OVERPAID',
  LATE: 'LATE',
  DUPLICATE_TRANSFER: 'DUPLICATE_TRANSFER',
  MEMBER_CLAIM: 'MEMBER_CLAIM',
});

export const CONTACT_CHANNEL = Object.freeze({
  PHONE: 'PHONE',
  ZALO: 'ZALO',
  EMAIL: 'EMAIL',
  COUNTER: 'COUNTER',
  OTHER: 'OTHER',
});

export const RECONCILIATION_STATUS_META = Object.freeze({
  OPEN: { color: 'blue', label: 'Đang mở' },
  WAITING_MEMBER: { color: 'cyan', label: 'Chờ hội viên phản hồi' },
  WAITING_TOPUP: { color: 'gold', label: 'Chờ chuyển bù' },
  REFUND_PENDING: { color: 'purple', label: 'Chờ hoàn tiền' },
  MATCHED: { color: 'green', label: 'Đã khớp' },
  REFUNDED: { color: 'default', label: 'Đã hoàn tiền' },
  REJECTED: { color: 'red', label: 'Đã từ chối' },
  IGNORED: { color: 'default', label: 'Đã bỏ qua' },
});

export const RECONCILIATION_REASON_META = Object.freeze({
  MEMBER_CLAIM: { color: 'blue', label: 'Báo đã chuyển khoản' },
  UNDERPAID: { color: 'gold', label: 'Chuyển thiếu tiền' },
  OVERPAID: { color: 'orange', label: 'Chuyển thừa tiền' },
  NO_MATCH: { color: 'default', label: 'Sai mã / không khớp' },
  LATE: { color: 'volcano', label: 'Tiền về sau hạn' },
  DUPLICATE_TRANSFER: { color: 'red', label: 'Chuyển lặp' },
  SCHEDULE_CONFLICT: { color: 'magenta', label: 'Trùng lịch học' },
});

export const CONTACT_CHANNEL_META = Object.freeze({
  PHONE: 'Điện thoại',
  ZALO: 'Zalo',
  EMAIL: 'Email',
  COUNTER: 'Tại quầy',
  OTHER: 'Khác',
});

export const ACTIVE_RECONCILIATION_STATUSES = [
  RECONCILIATION_STATUS.OPEN,
  RECONCILIATION_STATUS.WAITING_MEMBER,
  RECONCILIATION_STATUS.WAITING_TOPUP,
  RECONCILIATION_STATUS.REFUND_PENDING,
];

export const CONTACT_REQUIRED_REASONS = [
  RECONCILIATION_REASON.DUPLICATE_TRANSFER,
  RECONCILIATION_REASON.OVERPAID,
  RECONCILIATION_REASON.MEMBER_CLAIM,
  RECONCILIATION_REASON.SCHEDULE_CONFLICT,
];

export const MANUAL_CONFIRM_REASONS = [
  RECONCILIATION_REASON.MEMBER_CLAIM,
  RECONCILIATION_REASON.UNDERPAID,
];

export const RECONCILIATION_STATUS_OPTIONS = Object.entries(RECONCILIATION_STATUS_META).map(
  ([value, meta]) => ({ value, label: meta.label }),
);

export const RECONCILIATION_REASON_OPTIONS = Object.entries(RECONCILIATION_REASON_META).map(
  ([value, meta]) => ({ value, label: meta.label }),
);

export const CONTACT_CHANNEL_OPTIONS = Object.entries(CONTACT_CHANNEL_META).map(
  ([value, label]) => ({ value, label }),
);

/** Phiếu còn nằm trong hàng chờ đang xử lý. */
export const isActiveReconciliationCase = (record) =>
  Boolean(record) && ACTIVE_RECONCILIATION_STATUSES.includes(record.status);

/** Chỉ phiếu báo chuyển khoản hoặc chờ chuyển bù có hóa đơn và chưa hoàn mới được xác nhận thủ công. */
export function canConfirmManualPayment(record) {
  if (!isActiveReconciliationCase(record) || !record.invoiceId) return false;
  if (!MANUAL_CONFIRM_REASONS.includes(record.reason)) return false;
  return !(record.refunds?.length > 0);
}

/** BR-PAY-19: kiểm tra phiếu có bắt buộc ghi nhận ít nhất 1 lần liên hệ trước khi chốt hay không. */
export function needsContactBeforeConfirm(record) {
  if (!record || !CONTACT_REQUIRED_REASONS.includes(record.reason)) return false;
  return (record.contacts?.length ?? 0) === 0;
}

/** Gợi ý số tiền mặc định khi mở modal xác nhận thanh toán thủ công. */
export function getSuggestedConfirmAmount(record) {
  if (!record) return undefined;
  if (record.reason === RECONCILIATION_REASON.UNDERPAID) {
    return record.invoiceMissing > 0 ? record.invoiceMissing : record.amount;
  }
  return record.amount > 0 ? record.amount : record.invoiceMissing || undefined;
}

/** Chỉ từ chối được phiếu hội viên báo đã chuyển khoản đang mở. */
export const canRejectReconciliationClaim = (record) =>
  isActiveReconciliationCase(record) && record.reason === RECONCILIATION_REASON.MEMBER_CLAIM;

/** Chỉ bỏ qua được giao dịch NO_MATCH chưa gắn hóa đơn. */
export const canIgnoreReconciliationCase = (record) =>
  isActiveReconciliationCase(record) &&
  record.reason === RECONCILIATION_REASON.NO_MATCH &&
  !record.invoiceId;

/** Loại bỏ các tham số rỗng trước khi gửi yêu cầu lọc hàng chờ đối soát. */
export function cleanReconciliationQueryParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== '',
    ),
  );
}

/** Tạo thông báo rõ ràng theo kết quả ghi nhận tiền từ server (PAID / UNDERPAID / OVERPAID). */
export function formatConfirmOutcomeMessage(result, fallbackMessage = 'Đã xác nhận khoản tiền') {
  if (result?.outcome === 'PAID') {
    return 'Đã xác nhận thanh toán đủ — hóa đơn đã chuyển sang Đã thanh toán.';
  }
  if (result?.outcome === 'UNDERPAID') {
    const missingText = result.missing ? ` (còn thiếu ${formatCurrency(result.missing)})` : '';
    return `Đã ghi nhận một phần khoản tiền${missingText}. Phiếu chuyển sang Chờ chuyển bù.`;
  }
  if (result?.outcome === 'OVERPAID') {
    return 'Đã ghi nhận khoản tiền (chuyển thừa). Phiếu chuyển sang Chuyển thừa để xử lý phần dư.';
  }
  return fallbackMessage;
}
