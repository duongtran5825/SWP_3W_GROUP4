import { sendSuccess } from '../../common/utils/api-response.js';
import * as userService from './user.service.js';

/** GET /users - Danh sách tài khoản (Màn 8) */
export const list = async (req, res) => {
  const { items, meta } = await userService.list(req.validated.query);
  sendSuccess(res, { data: items, meta });
};
