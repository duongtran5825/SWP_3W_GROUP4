import { sendCreated } from '../../common/utils/api-response.js';
import * as authService from './auth.service.js';

/**
 * POST /auth/register - Đăng ký tài khoản hội viên (Màn 1 - Task S1-30).
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
export const register = async (req, res) => {
  const user = await authService.register(req.validated.body);
  sendCreated(res, user, 'Đăng ký thành công');
};
