import { http } from './http';

const BASE = '/audit-logs';

/** Lấy danh sách nhật ký thao tác phân trang và lọc phía server (S2-45). */
export const listAuditLogs = (params) => http.get(BASE, { params });
