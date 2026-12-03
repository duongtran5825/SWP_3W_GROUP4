import { sendCreated, sendSuccess } from '../../common/utils/api-response.js';
import * as authService from './auth.service.js';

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
 * GET /auth/me - Tải thông tin tài khoản và permissions của phiên hiện tại.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
export const me = async (req, res) => {
  const data = await authService.getMe(req.user.id);
  sendSuccess(res, { data });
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
