/* eslint-disable complexity */
import { INVOICE_CHANNEL, INVOICE_STATUS } from '@/constants';
import { invoiceDeadline } from '@/pages/payments/invoiceDetails';

const MS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 3600;
const PAD_WIDTH = 2;

const pad = (value) => String(value).padStart(PAD_WIDTH, '0');

export const CLAIM_STATUS_META = Object.freeze({
  OPEN: {
    type: 'info',
    title: 'Đã gửi báo chuyển khoản — đang chờ trung tâm đối chiếu',
  },
  WAITING_MEMBER: {
    type: 'info',
    title: 'Trung tâm đang liên hệ xác minh giao dịch chuyển khoản của bạn',
  },
  WAITING_TOPUP: {
    type: 'warning',
    title: 'Khoản chuyển khoản đã ghi nhận một phần — cần chuyển bổ sung',
  },
  MATCHED: {
    type: 'success',
    title: 'Báo chuyển khoản của bạn đã được đối chiếu thành công',
  },
  REJECTED: {
    type: 'error',
    title: 'Chưa xác nhận được giao dịch chuyển khoản',
  },
});

/** Tính thời gian đếm ngược đến hạn thanh toán gốc (MM:SS hoặc HH:MM:SS). */
export function formatPaymentCountdown(deadline, now = Date.now()) {
  if (!deadline) return { expired: false, remainingMs: 0, label: '' };
  const remainingMs = Math.max(0, new Date(deadline).getTime() - now);
  if (remainingMs <= 0) return { expired: true, remainingMs: 0, label: '00:00' };

  const totalSeconds = Math.ceil(remainingMs / MS_PER_SECOND);
  const hours = Math.floor(totalSeconds / SECONDS_PER_HOUR);
  const minutes = Math.floor((totalSeconds % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE);
  const seconds = totalSeconds % SECONDS_PER_MINUTE;
  const label =
    hours > 0 ? `${pad(hours)}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`;
  return { expired: false, remainingMs, label };
}

/** Tổng hợp trạng thái thanh toán online cho màn QR và theo dõi trạng thái (Màn 15). */
export function getOnlinePaymentState(invoice, now = Date.now()) {
  const deadline = invoiceDeadline(invoice);
  const holdReleaseAt = invoice?.holdReleaseAt ?? null;
  const amount = Number(invoice?.amount ?? 0);
  const receivedAmount = Number(invoice?.receivedAmount ?? 0);
  const remainingAmount = Math.max(0, amount - receivedAmount);
  const excessAmount = Math.max(0, receivedAmount - amount);
  const countdown = formatPaymentCountdown(deadline, now);
  const isGracePeriod =
    invoice?.status === INVOICE_STATUS.PENDING &&
    invoice?.channel === INVOICE_CHANNEL.ONLINE &&
    countdown.expired &&
    Boolean(holdReleaseAt) &&
    new Date(holdReleaseAt).getTime() > now;

  return {
    deadline,
    holdReleaseAt,
    amount,
    receivedAmount,
    remainingAmount,
    excessAmount,
    countdown,
    isGracePeriod,
    isUnderpaid: receivedAmount > 0 && receivedAmount < amount,
    isOverpaid: receivedAmount >= amount && amount > 0,
    latestClaim: invoice?.cases?.[0] ?? null,
  };
}

/** Chuẩn hóa thông điệp hiển thị cho phiếu "Tôi đã chuyển khoản" gần nhất của hóa đơn. */
export function getClaimStatusMeta(claim) {
  if (!claim?.status) return null;
  const meta = CLAIM_STATUS_META[claim.status] ?? {
    type: 'info',
    title: 'Yêu cầu đối chiếu chuyển khoản đang được xử lý',
  };
  return {
    type: meta.type,
    title: meta.title,
    description: claim.status === 'REJECTED' && claim.note ? `Lý do: ${claim.note}` : undefined,
  };
}
