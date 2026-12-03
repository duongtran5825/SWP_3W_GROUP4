import { http } from './http';

/** Lấy hóa đơn theo quyền xem tất cả hoặc phạm vi chính chủ. */
export const listInvoices = (params, { own = false, signal } = {}) =>
  http.get(own ? '/invoices/me' : '/invoices', { params, signal });

/** Chi tiết gồm hạn thanh toán gốc và các lần nhận tiền. */
export const getInvoice = (invoiceId, signal) => http.get(`/invoices/${invoiceId}`, { signal });

/** Lấy dữ liệu biên lai đã thanh toán cho bản in. */
export const getReceipt = (invoiceId, signal) =>
  http.get(`/invoices/${invoiceId}/receipt`, { signal });

/** Tải PDF có dấu tiếng Việt do máy chủ tạo. */
export const downloadReceipt = (invoiceId) =>
  http.get(`/invoices/${invoiceId}/receipt.pdf`, { responseType: 'blob' });
