import { INVOICE_CHANNEL, INVOICE_STATUS, INVOICE_STATUS_META } from '@/constants';

/** Tổng tiền đã nhận của hóa đơn (API danh sách trả sẵn receivedAmount, chi tiết trả payments). */
export const invoiceReceived = (invoice) =>
  Number(
    invoice?.receivedAmount ??
      (invoice?.payments ?? []).reduce(
        (sum, payment) => sum + Number(payment.receivedAmount || 0),
        0,
      ),
  );

/** Hạn thanh toán khóa học không kéo dài bởi khoảng chờ webhook. */
export const coursePaymentExpired = (invoice, now = Date.now()) => {
  const deadline = invoice?.paymentDeadline ?? invoice?.expiresAt;
  return invoice?.kind === 'COURSE' && Boolean(deadline) && new Date(deadline).getTime() <= now;
};

/**
 * BR-PAY-14: thu tiền mặt cho hóa đơn tại quầy đang chờ, hoặc thu phần còn thiếu của hóa đơn
 * online đã chuyển thiếu (hội viên ra quầy nộp bù).
 */
export const canCollectCash = ({ invoice, canRecordCash, now = Date.now() }) => {
  if (!canRecordCash || invoice?.status !== INVOICE_STATUS.PENDING) return false;
  if (invoice.paymentBlockReason || coursePaymentExpired(invoice, now)) return false;
  const amount = Number(invoice.amount);
  const received = invoiceReceived(invoice);
  if (!(amount > 0) || received >= amount) return false;
  if (invoice.channel === INVOICE_CHANNEL.COUNTER) return true;
  return received > 0;
};

/** Tiền mặt còn phải thu cho cả hai kênh, sau khi trừ phần tiền đã ghi nhận. */
export const cashDue = (invoice) =>
  Math.max(0, Number(invoice?.amount || 0) - invoiceReceived(invoice));

const statusMetaOf = (status) => INVOICE_STATUS_META[status] ?? { color: 'default', label: status };

/** Hóa đơn còn chờ: tách theo kênh thanh toán, phần đã nhận và hạn thanh toán. */
const pendingMeta = (invoice, now) => {
  const online = invoice.channel === INVOICE_CHANNEL.ONLINE;
  const received = invoiceReceived(invoice);
  if (coursePaymentExpired(invoice, now)) {
    const awaiting = online && new Date(invoice.holdReleaseAt).getTime() > now;
    return {
      color: 'orange',
      label: awaiting
        ? 'Hết hạn chuyển tiền, chờ xác nhận ngân hàng'
        : 'Hết hạn giữ chỗ, chờ xử lý',
    };
  }
  if (received > Number(invoice.amount)) {
    return { color: 'orange', label: 'Chuyển thừa, chờ xác nhận' };
  }
  if (online && invoice.expiresAt && new Date(invoice.expiresAt).getTime() <= now) {
    return INVOICE_STATUS_META[INVOICE_STATUS.FAILED];
  }
  if (received > 0) return { color: 'orange', label: 'Chờ chuyển bù' };
  return online
    ? { color: 'gold', label: 'Chờ chuyển khoản' }
    : { color: 'gold', label: 'Chờ thu tại quầy' };
};

/** Nhãn trạng thái hóa đơn theo kênh và tình trạng nhận tiền. */
export const invoiceStatusMeta = (invoice, now = Date.now()) => {
  if (!invoice) return { color: 'default', label: '—' };
  if (invoice.status === INVOICE_STATUS.PENDING) return pendingMeta(invoice, now);
  return statusMetaOf(invoice.status);
};
