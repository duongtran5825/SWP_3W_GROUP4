import { sendSuccess } from '../../common/utils/api-response.js';
import * as settingService from './setting.service.js';

/**
 * GET /settings - Xem danh sách cấu hình nhóm theo group (Màn S27 - Task S1-33).
 * @param {import('express').Request} _req
 * @param {import('express').Response} res
 */
export const list = async (_req, res) => {
  const data = await settingService.listGrouped();
  sendSuccess(res, { data });
};

/**
 * PUT /settings - Sửa cấu hình hệ thống (Màn S27 - Task S1-33).
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
export const updateMany = async (req, res) => {
  const data = await settingService.updateMany(req.validated.body.items, req.user);
  sendSuccess(res, { data, message: 'Cập nhật cấu hình thành công' });
};
