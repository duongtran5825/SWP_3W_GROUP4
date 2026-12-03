import { amountInWords } from '@scms/shared';
import { drawCenterHeader, renderPdf } from '../../common/utils/pdf-document.js';
import { Enums } from '../../config/db.js';
import { SPRINT3, TIME } from '../../constants/index.js';
import { getReceipt, purchaseLabel, purchaseTerm } from './invoice.service.js';

const PDF = Object.freeze({
  TITLE_FONT_SIZE: 16,
  BODY_FONT_SIZE: SPRINT3.PDF_FONT_SIZE,
});
const PAYMENT_PROVIDER_LABELS = {
  [Enums.PaymentProvider.COUNTER]: 'Tiền mặt tại quầy',
  [Enums.PaymentProvider.MANUAL]: 'Ghi nhận thủ công',
  [Enums.PaymentProvider.SEPAY]: 'Chuyển khoản SePay',
};
const formatMoney = (value, currency) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency }).format(value);
const formatDate = (value) =>
  value
    ? new Intl.DateTimeFormat('vi-VN', {
        timeZone: TIME.VIETNAM_ZONE,
        dateStyle: 'short',
        timeStyle: 'short',
      }).format(value)
    : '—';

function drawPayments(doc, payments, currency) {
  for (const payment of payments) {
    const provider = PAYMENT_PROVIDER_LABELS[payment.provider] ?? payment.provider;
    doc.text(`${formatDate(payment.paidAt)} · ${provider}`);
    doc
      .text(
        `Thực nhận: ${formatMoney(payment.receivedAmount, currency)} · Mã: ${payment.reference || '—'}`,
      )
      .text(`Người thu: ${payment.actor?.fullName ?? 'Hệ thống'}`)
      .moveDown();
  }
}

function drawReceipt(doc, { invoice, center, currency }) {
  drawCenterHeader(doc, center);
  doc.fontSize(PDF.TITLE_FONT_SIZE).text('BIÊN LAI THANH TOÁN', { align: 'center' }).moveDown();
  doc.fontSize(PDF.BODY_FONT_SIZE);
  const fields = [
    ['Mã hóa đơn', invoice.code],
    ['Hội viên', invoice.user.fullName],
    ['Sản phẩm', purchaseLabel(invoice)],
    ['Thời hạn mua', purchaseTerm(invoice)],
    ['Ngày thanh toán', formatDate(invoice.paidAt)],
    ['Trạng thái', 'Đã thanh toán'],
    ['Số tiền', formatMoney(invoice.amount, currency)],
    ['Bằng chữ', amountInWords(invoice.amount)],
  ];
  for (const [label, value] of fields) doc.text(`${label}: ${value ?? '—'}`).moveDown();
  doc.text('CÁC LẦN THANH TOÁN').moveDown();
  drawPayments(doc, invoice.payments, currency);
  doc.moveDown().text('Cảm ơn hội viên đã sử dụng dịch vụ của trung tâm.', { align: 'center' });
}

/**
 * Sinh PDF từ hóa đơn đã được kiểm tra quyền sở hữu và trạng thái thanh toán.
 * @param {number} id
 * @param {{ id: number }} actor
 * @param {boolean} canExportAll
 * @returns {Promise<Buffer>}
 */
export const createReceiptPdf = async (id, actor, canExportAll) => {
  const receipt = await getReceipt(id, actor, canExportAll);
  return renderPdf((doc) => drawReceipt(doc, receipt), receipt.invoice.code);
};
