import { sendSuccess } from '../../common/utils/api-response.js';
import * as service from './audit.service.js';

/** Trả nhật ký và thông tin phân trang theo bộ lọc đã kiểm tra. */
export const list = async (req, res) => {
  const { items, meta } = await service.list(req.validated.query);
  sendSuccess(res, { data: items, meta });
};
