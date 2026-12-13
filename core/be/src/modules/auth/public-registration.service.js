import { ApiError } from '../../common/errors/api-error.js';
import { Enums, prisma } from '../../config/db.js';
import { USER_WITH_ROLE } from '../user/user.mapper.js';
import {
  canEnablePublicRegistration,
  lockRegistrationRole,
} from '../role/public-registration-policy.js';

const registrationUnavailable = () => ApiError.businessRule('Đăng ký hội viên trực tuyến đang tắt');

/** Cấp vai trò hội viên trong cùng transaction với lần kiểm tra trạng thái đăng ký cuối. */
export const createPublicAccount = (data, passwordHash) =>
  prisma.$transaction(
    async (tx) => {
      const candidate = await tx.role.findFirst({
        where: { isDefault: true, isSystem: true, registrationEnabled: true },
        select: { id: true },
      });
      if (!candidate) throw registrationUnavailable();
      await lockRegistrationRole(tx, candidate.id);
      const role = await tx.role.findUnique({
        where: { id: candidate.id },
        include: { permissions: { select: { permission: { select: { code: true } } } } },
      });
      if (!role?.registrationEnabled || !canEnablePublicRegistration(role))
        throw registrationUnavailable();
      return tx.user.create({
        data: { ...data, passwordHash, roleId: role.id },
        include: USER_WITH_ROLE,
      });
    },
    { isolationLevel: Enums.TransactionIsolationLevel.ReadCommitted },
  );
