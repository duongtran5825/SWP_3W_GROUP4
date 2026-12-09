import { drawCenterHeader, renderPdf } from '../../common/utils/pdf-document.js';
import { amountInWords } from '@scms/shared';
import { getReceipt, invoiceTotals, purchaseLabel, purchaseTerm } from './invoice.service.js';

const PDF = Object.freeze({
  title: 16,
  section: 10,
  body: 9,
  small: 8,
  sectionGap: 0.5,
  fieldGap: 0.25,
  paymentGap: 0.5,
});
const money = (value, currency) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency }).format(value);
const date = (value) =>
  value ? new Date(value).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }) : '—';
const invoiceChannels = { ONLINE: 'Trực tuyến', COUNTER: 'Tại quầy' };
const providers = {
  COUNTER: 'Tiền mặt tại quầy',
  SEPAY: 'Chuyển khoản SePay',
  MANUAL: 'Ghi nhận thủ công',
};

function drawReceipt(doc, { invoice, center, currency }) {
  drawCenterHeader(doc, center);
  doc.fontSize(PDF.title).text('HÓA ĐƠN THANH TOÁN', { align: 'center' });
  doc.fontSize(PDF.small).text(`Mã hóa đơn: ${invoice.code}`, { align: 'center' }).moveDown();
  drawSection(doc, 'THÔNG TIN HÓA ĐƠN');
  drawFields(doc, [
    ['Ngày lập', date(invoice.createdAt)],
    ['Ngày thanh toán', date(invoice.paidAt)],
    ['Kênh hóa đơn', invoiceChannels[invoice.channel] ?? invoice.channel],
    ['Trạng thái', 'Đã thanh toán'],
  ]);
  drawSection(doc, 'THÔNG TIN HỘI VIÊN');
  drawFields(doc, [
    ['Họ và tên', invoice.user.fullName],
    ['Email', invoice.user.email || '—'],
    ['Số điện thoại', invoice.user.phone || '—'],
  ]);
  drawSection(doc, 'NỘI DUNG THANH TOÁN');
  const totals = invoiceTotals(invoice);
  drawFields(doc, [
    ['Sản phẩm', purchaseLabel(invoice)],
    ['Thời hạn / số buổi', purchaseTerm(invoice)],
    ['Tổng hóa đơn', money(invoice.amount, currency)],
    ['Bằng chữ', amountInWords(invoice.amount)],
    ['Đã thu', money(totals.paidAmount, currency)],
    ['Đã hoàn', money(totals.refundedAmount, currency)],
    ['Thực thu', money(totals.receivedAmount, currency)],
  ]);
  drawSection(doc, 'CHI TIẾT CÁC LẦN THU');
  drawPayments(doc, invoice.payments, currency);
  doc.moveDown().fontSize(PDF.small).text('Cảm ơn hội viên đã sử dụng dịch vụ của trung tâm.', {
    align: 'center',
  });
}

function drawSection(doc, title) {
  doc.moveDown(PDF.sectionGap).fontSize(PDF.section).text(title).moveDown(PDF.fieldGap);
  doc.fontSize(PDF.body);
}

function drawFields(doc, fields) {
  for (const [label, value] of fields) doc.text(`${label}: ${value}`).moveDown(PDF.fieldGap);
}

function drawPayments(doc, payments, currency) {
  if (!payments.length) return doc.text('Không có lần thu được ghi nhận.');
  payments.forEach((payment, index) => {
    doc.fontSize(PDF.small).text(`Lần ${index + 1} · ${date(payment.paidAt)}`);
    doc.fontSize(PDF.body).text(`Phương thức: ${providers[payment.provider] ?? payment.provider}`);
    doc.text(`Mã tham chiếu: ${payment.reference || '—'}`);
    doc.text(`Số tiền: ${money(payment.receivedAmount, currency)}`);
    doc.text(`Người thu: ${payment.actor?.fullName ?? 'Hệ thống'}`).moveDown(PDF.paymentGap);
  });
}

/** PDF A5 dọc lấy từ bản ghi PAID và cấu hình trung tâm; không nhận tiền từ client. */
export const createReceiptPdf = async (id, actor, canExportAll) => {
  const receipt = await getReceipt(id, actor, canExportAll);
  return renderPdf((doc) => drawReceipt(doc, receipt), receipt.invoice.code);
};
