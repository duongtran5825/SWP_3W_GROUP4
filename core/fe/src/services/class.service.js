import { http } from './http';

const BASE = '/classes';

/** Lấy danh sách lớp phân trang trong phạm vi server cho phép. */
export const listClasses = (params) => http.get(BASE, { params });

/** Lấy chi tiết lớp và thông tin đăng ký theo phạm vi quyền. */
export const getClass = (classId, params) => http.get(`${BASE}/${classId}`, { params });

/** Lấy các bộ môn và huấn luyện viên khả dụng cho bộ lọc lớp. */
export const getClassFilters = () => http.get(`${BASE}/filters`);

/** Lấy danh sách học viên và dữ liệu đăng ký của lớp. */
export const getClassRoster = (classId) => http.get(`${BASE}/${classId}/roster`);

/** Hủy lớp theo chính sách của server. */
export const cancelClass = (classId) => http.delete(`${BASE}/${classId}`);

/** Yêu cầu tạo hóa đơn khóa học, có thể vào hàng chờ khi server báo hết chỗ. */
export const createCourseOrder = (classId, joinWaitlistWhenFull, memberId) =>
  http.post(`${BASE}/${classId}/orders`, { joinWaitlistWhenFull, memberId });

/** Đăng ký trực tiếp một lớp miễn phí. */
export const enrollFreeClass = (classId) => http.post(`${BASE}/${classId}/enrollments/me`);

/** Đăng ký lớp miễn phí hộ hội viên. */
export const enrollClassForMember = (classId, memberId) =>
  http.post(`${BASE}/${classId}/enrollments`, { memberId });

/** Hủy đăng ký miễn phí hoặc giải phóng chỗ giữ chưa thanh toán. */
export const cancelClassForMember = (classId, memberId) =>
  http.delete(`${BASE}/${classId}/enrollments/${memberId}`);

/** Hủy đăng ký hoặc chỗ giữ của tài khoản đang đăng nhập. */
export const cancelOwnEnrollment = (classId) => http.delete(`${BASE}/${classId}/enrollments/me`);

/** Lấy danh sách các lớp hội viên đã đăng ký, kèm điều kiện hủy. */
export const listMemberClasses = (memberId) => http.get(`/members/${memberId}/enrollments`);

/** Xem tiền hoàn trước khi hủy hộ khóa đã thanh toán. */
export const previewPaidEnrollmentCancellation = (enrollmentId) =>
  http.get(`/enrollments/${enrollmentId}/cancel-preview`);

/** Hủy hộ khóa đã thanh toán và lưu lý do. */
export const cancelPaidEnrollment = (enrollmentId, reason) =>
  http.post(`/enrollments/${enrollmentId}/cancel`, { reason });

/** Tham gia hàng chờ lớp miễn phí qua endpoint hàng chờ. */
export const joinClassWaitlist = (classId) => http.post(`${BASE}/${classId}/waitlist/me`);
