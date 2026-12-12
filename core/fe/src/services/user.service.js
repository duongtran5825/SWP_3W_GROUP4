import { http } from './http';

const BASE = '/users';

/** @param {{ page?: number, pageSize?: number, search?: string, roleId?: number, status?: string }} params */
export const listUsers = (params) => http.get(BASE, { params });

/** @param {{ email: string, password: string, fullName: string, phone?: string, roleId: number }} payload */
export const createUser = (payload) => http.post(BASE, payload);

/** @param {number} id @param {number} roleId */
export const updateUserRole = (id, roleId) => http.patch(`${BASE}/${id}/role`, { roleId });

/** @param {number} id @param {string} status @param {boolean} [confirmed] */
export const updateUserStatus = (id, status, confirmed) =>
  http.patch(`${BASE}/${id}/status`, { status, confirmed });

/** Tùy chọn bộ môn đang hoạt động để phân công cho huấn luyện viên. */
export const listTeachingSubjects = () => http.get(`${BASE}/teaching-subjects`);

/** Cập nhật các bộ môn huấn luyện viên được dạy. */
export const updateCoachSubjects = (id, subjectIds) =>
  http.put(`${BASE}/${id}/subjects`, { subjectIds });
