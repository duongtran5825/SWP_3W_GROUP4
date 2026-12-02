import { sendSuccess } from '../../common/utils/api-response.js';
import * as ownService from './member-own.service.js';

/**
 * PATCH /members/me - Cập nhật hồ sơ cá nhân (Màn S20 - Task S1-31).
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
export const updateOwn = async (req, res) =>
  sendSuccess(res, {
    data: await ownService.updateOwn(req.user, req.validated.body),
    message: 'Cập nhật hồ sơ thành công',
  });
