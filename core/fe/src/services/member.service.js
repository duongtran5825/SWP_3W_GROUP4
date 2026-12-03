import { http } from './http';

/** Các thao tác hội viên lấy dữ liệu và quyết định từ API. */
export const listMembers = (params) => http.get('/members', { params });
export const getMember = (id) => http.get(`/members/${id}`);
export const createMember = (values) => http.post('/members', values);
export const updateMember = (id, values) => http.put(`/members/${id}`, values);
export const getOwnProfile = () => http.get('/members/me');
export const updateOwnProfile = (values) => http.patch('/members/me', values);
