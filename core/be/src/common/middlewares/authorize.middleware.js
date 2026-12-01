import * as permissionService from '../../modules/permission/permission.service.js';
import { ApiError } from '../errors/api-error.js';

/**
 * Middleware phan quyen DYNAMIC: cho qua neu user co IT NHAT MOT permission trong danh sach.
 * Quyen duoc doc tu DB theo role cua user (co cache ngan).
 *
 * @param {...string} requiredCodes permission code (PERMISSIONS.*)
 * @returns {import('express').RequestHandler}
 */
export const authorize =
  (...requiredCodes) =>
  async (req, _res, next) => {
    if (!req.user) throw ApiError.unauthorized();

    const granted = await permissionService.getCodesByRoleId(req.user.roleId);
    const allowed = requiredCodes.some((code) => granted.has(code));
    if (!allowed) throw ApiError.forbidden();

    req.permissions = granted;
    next();
  };
