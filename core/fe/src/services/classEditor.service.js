import { http } from './http';

/** Danh sách HLV đang hoạt động có bộ môn giảng dạy. */
export const listClassCoaches = () => http.get('/classes/coaches');

/** Giờ hoạt động dùng để hiển thị phạm vi thời gian có thể chọn. */
export const listOperatingFrames = () => http.get('/operating-frames');

/** Tạo lớp và lưu các buổi do máy chủ sinh. */
export const createClass = (payload) => http.post('/classes', payload);

/** Kiểm tra lịch và lấy ảnh hưởng của thay đổi trước khi lưu. */
export const previewClassUpdate = (id, payload) =>
  http.post(`/classes/${id}/update-preview`, payload);

/** Lưu cấu hình lớp sau khi quản lý xác nhận. */
export const updateClass = (id, payload) => http.put(`/classes/${id}`, payload);
