import { sendSuccess } from '../../common/utils/api-response.js';
import * as userService from './user.service.js';

/** GET /users - Danh sách tài khoản (Màn 8) */
export const list = async (req, res) => {
  const { items, meta } = await userService.list(req.validated.query);
  sendSuccess(res, { data: items, meta });
};

/** PATCH /users/:id/status - Khóa hoặc kích hoạt lại tài khoản. */
export const updateStatus = async (req, res) => {
  const user = await userService.updateStatus(
    req.validated.params.id,
    req.validated.body.status,
    req.user,
  );
  sendSuccess(res, { data: user, message: 'Cập nhật trạng thái tài khoản thành công' });
};

/** PATCH /users/:id/role - Gán vai trò mới cho tài khoản. */
export const assignRole = async (req, res) => {
  const user = await userService.assignRole(
    req.validated.params.id,
    req.validated.body.roleId,
    req.user,
  );
  sendSuccess(res, { data: user, message: 'Cập nhật vai trò tài khoản thành công' });
};
