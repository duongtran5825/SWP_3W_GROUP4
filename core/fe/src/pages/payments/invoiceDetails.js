import { PERMISSIONS } from '@scms/shared';
import { INVOICE_STATUS } from '@/constants';

export const ENROLLMENT_STATUS_META = Object.freeze({
  BOOKED: { color: 'green', label: 'Đã xác nhận đăng ký' },
  CANCELLED: { color: 'default', label: 'Đã hủy đăng ký' },
  PENDING_PAYMENT: { color: 'gold', label: 'Giữ chỗ, chờ thanh toán' },
});

/** Nhãn lưu trên hóa đơn giúp đọc được cả các khoản thu lịch sử. */
export const invoiceLabel = (invoice) =>
  invoice.planName ?? invoice.plan?.name ?? invoice.membership?.plan?.name ?? '—';

/** Dùng hạn thanh toán gốc, kể cả khi máy chủ giữ chỗ thêm để chờ webhook. */
export const invoiceDeadline = (invoice) => invoice.paymentDeadline ?? invoice.expiresAt;

/** Một đăng ký trong lớp có thể đã được thay bằng đăng ký của hóa đơn khác. */
export const getLinkedEnrollment = (invoice, course) => {
  const enrollment = course?.enrollment;
  return Number.isSafeInteger(invoice.id) && enrollment?.invoiceId === invoice.id
    ? enrollment
    : null;
};

/** Máy chủ cho xuất toàn bộ hoặc xuất biên lai của chính người xem. */
export const canIssueReceipt = ({ invoice, viewerId, can }) =>
  invoice.status === INVOICE_STATUS.PAID &&
  (can(PERMISSIONS.INVOICE_EXPORT) ||
    (Number.isSafeInteger(viewerId) &&
      invoice.userId === viewerId &&
      can(PERMISSIONS.INVOICE_EXPORT_OWN, PERMISSIONS.INVOICE_READ_OWN)));
