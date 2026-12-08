import { http } from './http';

/** Lấy hóa đơn theo quyền xem tất cả hoặc phạm vi chính chủ. */
export const listInvoices = (params, { own = false, signal } = {}) =>
  http.get(own ? '/invoices/me' : '/invoices', { params, signal });

/** Chi tiết gồm hạn thanh toán gốc và các lần nhận tiền. */
export const getInvoice = (invoiceId, signal) => http.get(`/invoices/${invoiceId}`, { signal });

/** Thu tiền mặt tại quầy cho hóa đơn khóa học hoặc thu bù phần còn thiếu (S1-34, S1-55). */
export const collectCash = (invoiceId) => http.post(`/payments/invoices/${invoiceId}/cash`);

/** Gửi thông tin chuyển khoản để nhân viên đối soát. */
export const claimInvoiceTransfer = (invoiceId, values) =>
  http.post(`/invoices/${invoiceId}/claims`, values);

/** Lịch sử các khoản nhận tiền theo quyền xem toàn trung tâm hoặc chính chủ. */
export const listPayments = (params, { own = false, signal } = {}) =>
  http.get(own ? '/payments/me' : '/payments', { params, signal });

/** Lấy dữ liệu biên lai đã thanh toán cho bản in. */
export const getReceipt = (invoiceId, signal) =>
  http.get(`/invoices/${invoiceId}/receipt`, { signal });

/** Tải PDF có dấu tiếng Việt do máy chủ tạo. */
export const downloadReceipt = (invoiceId) =>
  http.get(`/invoices/${invoiceId}/receipt.pdf`, { responseType: 'blob' });
