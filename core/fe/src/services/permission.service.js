import { http } from './http';

const BASE = '/permissions';

/** Danh sách permission nhóm theo module cho ma trận phân quyền. */
export const listPermissions = () => http.get(BASE);
