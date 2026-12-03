import { http } from './http';

/** Cấu hình được xác thực và kiểm tra miền giá trị bởi máy chủ. */
export const listSettings = () => http.get('/settings');
export const updateSettings = (items) => http.put('/settings', { items });
