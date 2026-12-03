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
export const createCourseOrder = (classId, joinWaitlistWhenFull) =>
  http.post(`${BASE}/${classId}/orders`, { joinWaitlistWhenFull });

/** Đăng ký trực tiếp một lớp miễn phí. */
export const enrollFreeClass = (classId) => http.post(`${BASE}/${classId}/enrollments/me`);

/** Tham gia hàng chờ lớp miễn phí qua endpoint hàng chờ. */
export const joinClassWaitlist = (classId) => http.post(`${BASE}/${classId}/waitlist/me`);
