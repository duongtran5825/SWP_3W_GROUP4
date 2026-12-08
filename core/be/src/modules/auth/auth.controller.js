import { sendCreated, sendSuccess } from '../../common/utils/api-response.js';
import { getCodesByRoleId } from '../permission/permission.service.js';
import * as authService from './auth.service.js';
import * as passwordResetService from './password-reset.service.js';
import * as emailVerificationService from './email-verification.service.js';
import * as supportContactService from './support-contact.service.js';
import { StatusCodes } from 'http-status-codes';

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

/** POST /auth/password-changes - Đổi mật khẩu từ phiên đã xác thực (Màn S20 - Task S1-04). */
export const changePassword = async (req, res) => {
  await authService.changePassword(req.user.id, req.validated.body);
  sendSuccess(res, {
    message: 'Đổi mật khẩu thành công. Vui lòng đăng nhập lại bằng mật khẩu mới.',
  });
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

/** Gửi yêu cầu đặt lại mật khẩu với phản hồi không tiết lộ email có tồn tại. */
export const requestPasswordReset = async (req, res) => {
  await passwordResetService.requestPasswordReset(req.validated.body);
  sendSuccess(res, {
    message: 'Nếu email có tài khoản, hướng dẫn đặt lại sẽ được gửi tới hộp thư đó.',
  });
};

/** Kiểm tra token trước khi hiển thị biểu mẫu mật khẩu mới. */
export const validatePasswordReset = async (req, res) => {
  await passwordResetService.validatePasswordReset(req.validated.body.token);
  sendSuccess(res, { data: { valid: true }, message: 'Liên kết còn hiệu lực' });
};

/** Đổi mật khẩu và đánh dấu token đã dùng trong một transaction. */
export const confirmPasswordReset = async (req, res) => {
  await passwordResetService.confirmPasswordReset(req.validated.body);
  sendSuccess(res, { message: 'Mật khẩu đã được cập nhật' });
};

/** POST /auth/email-verifications */
export const requestEmailVerification = async (req, res) => {
  await emailVerificationService.requestVerification(req.validated.body);
  sendSuccess(res, {
    message: 'Nếu email tồn tại và chưa xác minh, chúng tôi đã gửi liên kết xác minh.',
    status: StatusCodes.ACCEPTED,
  });
};

/** POST /auth/email-verifications/confirm */
export const confirmEmailVerification = async (req, res) => {
  const data = await emailVerificationService.confirmVerification(req.validated.body);
  sendSuccess(res, { data, message: 'Xác minh email thành công' });
};

/** GET /auth/support-contacts */
export const getSupportContacts = async (_req, res) =>
  sendSuccess(res, { data: await supportContactService.getSupportContacts() });
