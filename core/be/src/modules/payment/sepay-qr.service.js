import { Enums } from '../../config/db.js';
import { env } from '../../config/env.js';
import { getSepayReceivingAccount } from '../setting/setting.service.js';
import { invoiceTotals } from './invoice.service.js';

const hasSepayConnection = () => Boolean(env.SEPAY_WEBHOOK_API_KEY || env.SEPAY_API_TOKEN);

/**
 * Thông tin hội viên cần để chuyển khoản cho hoá đơn online còn chờ.
 * Tài khoản nhận tiền đọc từ system_settings để mỗi môi trường/thành viên tự cấu hình qua UI;
 * nội dung chuyển khoản = mã hoá đơn để webhook khớp lại hoá đơn.
 * @param {{ code: string, amount: number, channel: string, status: string, expiresAt: Date }} invoice
 * @returns {Promise<object|null>} null khi không phải hoá đơn online còn hạn hoặc chưa cấu hình tài khoản
 */
export const buildPaymentInstruction = async (invoice) => {
  const deadline = new Date(invoice.expiresAt).getTime();
  // Không mời chuyển tiền khi cả webhook và kênh đối soát SePay đều chưa cấu hình.
  if (!hasSepayConnection()) return null;
  if (
    invoice.channel !== Enums.InvoiceChannel.ONLINE ||
    invoice.status !== Enums.InvoiceStatus.PENDING ||
    // Quá hạn nhưng job chưa kịp chuyển FAILED: không cho quét QR chuyển vào hoá đơn sắp huỷ.
    deadline <= Date.now()
  ) {
    return null;
  }
  const { receivedAmount } = invoiceTotals(invoice);
  // Đã nhận đủ/thừa (chờ quản lý xác nhận): không còn gì để chuyển.
  if (receivedAmount >= invoice.amount) return null;
  const { bankCode, accountNumber, accountName } = await getSepayReceivingAccount();
  if (!bankCode || !accountNumber || deadline <= Date.now()) return null;
  const qr = new URL(env.SEPAY_QR_BASE_URL);
  qr.searchParams.set('acc', accountNumber);
  qr.searchParams.set('bank', bankCode);
  const amount = invoice.amount - receivedAmount;
  qr.searchParams.set('amount', String(amount));
  // VietQR loại bỏ dấu gạch trong tiền tố. Hiển thị và mã hoá cùng một nội dung.
  const content = invoice.code.replace(/[-_]/g, '');
  qr.searchParams.set('des', content);
  return {
    bankCode,
    accountNumber,
    accountName: accountName || null,
    amount,
    receivedAmount,
    content,
    qrUrl: qr.toString(),
    expiresAt: invoice.expiresAt,
  };
};
