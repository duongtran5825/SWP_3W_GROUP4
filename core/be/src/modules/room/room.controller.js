import { sendSuccess } from '../../common/utils/api-response.js';
import * as roomService from './room.service.js';

/** GET /rooms - Danh sách phòng tập. */
export const list = async (req, res) => {
  const { items, meta } = await roomService.list(req.validated.query);
  return sendSuccess(res, { data: items, meta });
};
