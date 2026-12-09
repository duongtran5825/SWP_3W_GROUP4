import { http } from './http';

const BASE = '/reconciliations';

/** Lấy danh sách hàng chờ đối soát phân trang và lọc phía server (Màn S29). */
export const listReconciliations = (params) => http.get(BASE, { params });

/** Lấy số lượng phiếu đang mở, chuyển lặp và quá hạn cho thống kê đầu trang. */
export const getReconciliationSummary = () => http.get(`${BASE}/summary`);

/** Lấy chi tiết một phiếu đối soát kèm hóa đơn, webhook log và nhật ký liên hệ. */
export const getReconciliationCase = (caseId) => http.get(`${BASE}/${caseId}`);

/** Ghi nhận một lần liên hệ hội viên trên phiếu đối soát (BR-PAY-19). */
export const addReconciliationContact = (caseId, payload) =>
  http.post(`${BASE}/${caseId}/contacts`, payload);

/** Xác nhận thanh toán thủ công vào hóa đơn gắn với phiếu đối soát (UC-PAY-05, S2-49). */
export const confirmReconciliationPayment = (caseId, payload) =>
  http.post(`${BASE}/${caseId}/confirm`, payload);

/** Từ chối phiếu hội viên báo đã chuyển khoản khi không tìm thấy giao dịch. */
export const rejectReconciliationClaim = (caseId, payload) =>
  http.post(`${BASE}/${caseId}/reject`, payload);

/** Bỏ qua giao dịch không khớp hóa đơn nào kèm ghi chú bắt buộc. */
export const ignoreReconciliationCase = (caseId, payload) =>
  http.post(`${BASE}/${caseId}/ignore`, payload);
