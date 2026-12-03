import { sendCreated, sendSuccess } from '../../common/utils/api-response.js';
import { getCodesByRoleId } from '../permission/permission.service.js';
import * as authService from './auth.service.js';

/** Trả hồ sơ và danh sách quyền mới nhất từ database cho phiên hiện tại. */
export const me = async (req, res) => {
  const permissions = await getCodesByRoleId(req.user.roleId);
  sendSuccess(res, { data: { user: req.user, permissions: [...permissions] } });
};

/** Thu hồi phiên hiện tại và yêu cầu đăng nhập lại. */
export const logout = async (req, res) => {
  await authService.logout(req.user.id);
  sendSuccess(res, { message: 'Đăng xuất thành công' });
};

/**
 * POST /auth/login - Đăng nhập bằng email hoặc SĐT (Màn 1 - Task S1-01).
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
export const login = async (req, res) => {
  const data = await authService.login(req.validated.body, { ip: req.ip });
  sendSuccess(res, { data, message: 'Đăng nhập thành công' });
};

/**
 * POST /auth/register - Đăng ký tài khoản hội viên (Màn 1 - Task S1-30).
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
export const register = async (req, res) => {
  const user = await authService.register(req.validated.body);
  sendCreated(res, user, 'Đăng ký thành công');
};
