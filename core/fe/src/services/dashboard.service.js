import { http } from './http';

const SCHEDULE_PATHS = Object.freeze({
  own: '/schedule/me',
  teaching: '/schedule/teaching',
  management: '/schedule/week',
});

/** Tổng quan hội viên (đang hoạt động, đã đăng ký khóa, đang chờ). */
export const getMemberSummary = () => http.get('/members/summary');

/** Lịch riêng của hội viên, lịch dạy hoặc lịch quản lý theo phạm vi quyền. */
export const getSchedule = (kind, params) => http.get(SCHEDULE_PATHS[kind], { params });

/** Báo cáo thực thu tổng quan theo khoảng ngày (khi backend bật module báo cáo). */
export const getReport = (params) => http.get('/reports/dashboard', { params });

/** Số phiếu đối soát đang mở (khi backend bật module đối soát). */
export const getReconciliationSummary = () => http.get('/reconciliations/summary');
