import { sendCreated, sendSuccess } from '../../common/utils/api-response.js';
import * as userService from './user.service.js';

/** GET /users - Danh sách tài khoản (Màn 8) */
export const list = async (req, res) => {
  const { items, meta } = await userService.list(req.validated.query);
  sendSuccess(res, { data: items, meta });
};

/** POST /users - Tạo tài khoản nhân viên (Màn 8 - Task S1-02) */
export const create = async (req, res) => {
  const user = await userService.create(req.validated.body, req.user);
  sendCreated(res, user, 'Tạo tài khoản nhân viên thành công');
};
