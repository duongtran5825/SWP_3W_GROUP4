import { http } from './http';

const BASE = '/notifications';

/** Lấy danh sách thông báo của tài khoản hiện tại. */
export const listNotifications = (params) => http.get(BASE, { params });

/** Đánh dấu một thông báo của tài khoản hiện tại là đã đọc. */
export const markNotificationRead = (id) => http.patch(`${BASE}/${id}/read`);

/** Đánh dấu nhiều thông báo của tài khoản hiện tại là đã đọc. */
export const markNotificationsRead = (ids) => http.patch(`${BASE}/read`, { ids });
