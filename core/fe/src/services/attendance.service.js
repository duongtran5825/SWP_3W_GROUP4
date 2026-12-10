import { http } from './http';

/** Lịch sử thuộc tài khoản đăng nhập, phạm vi được xác định bởi server. */
export const listOwnAttendance = (params, signal) =>
  http.get('/attendance/history/me', { params, signal });

/** Lấy danh sách hội viên và kết quả đang lưu của một buổi. */
export const getSessionAttendance = (id) => http.get(`/classes/sessions/${id}/attendance`);

/** Gửi các kết quả đã chọn để máy chủ kiểm tra quyền và hạn điểm danh. */
export const recordSessionAttendance = (id, entries) =>
  http.put(`/classes/sessions/${id}/attendance`, { entries });

/** Gửi lý do mở hạn sửa cho buổi đã kết thúc. */
export const unlockSessionAttendance = (id, reason) =>
  http.post(`/classes/sessions/${id}/attendance-unlock`, { reason });

/** Báo nghỉ một buổi cho tài khoản đang đăng nhập. */
export const excuseOwnSession = (id) => http.post(`/classes/sessions/${id}/excuse`, {});

/** Hủy báo nghỉ của chính mình trước khi buổi bắt đầu. */
export const cancelOwnSessionExcuse = (id) => http.delete(`/classes/sessions/${id}/excuse`);
