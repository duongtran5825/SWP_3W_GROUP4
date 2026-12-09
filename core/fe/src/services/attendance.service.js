import { http } from './http';

/** Lịch sử thuộc tài khoản đăng nhập, phạm vi được xác định bởi server. */
export const listOwnAttendance = (params, signal) =>
  http.get('/attendance/history/me', { params, signal });
