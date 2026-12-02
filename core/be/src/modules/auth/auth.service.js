import { ApiError } from '../../common/errors/api-error.js';
import { ensureUniqueContacts } from '../../common/utils/account-contacts.js';
import { recordAudit } from '../../common/utils/audit.js';
import { hashPassword } from '../../common/utils/password.js';
import { prisma } from '../../config/db.js';
import { AUDIT_ACTIONS, ENTITIES } from '../../constants/index.js';
import { USER_WITH_ROLE, toPublicUser } from '../user/user.mapper.js';

/**
 * Tự đăng ký tài khoản online (Màn 1 - Task S1-30).
 * Vai trò được gán tự động theo Role.isDefault trong DB.
 * @param {{ email: string, password: string, fullName: string, phone?: string }} data
 * @returns {Promise<object>}
 */
export const register = async ({ password, ...data }) => {
  await ensureUniqueContacts(data);
  const defaultRole = await prisma.role.findFirst({ where: { isDefault: true } });
  if (!defaultRole) {
    throw ApiError.businessRule('Hệ thống chưa cấu hình vai trò mặc định cho đăng ký');
  }

  const user = await prisma.user.create({
    data: { ...data, passwordHash: await hashPassword(password), roleId: defaultRole.id },
    include: USER_WITH_ROLE,
  });

  recordAudit({
    userId: user.id,
    action: AUDIT_ACTIONS.REGISTER,
    entity: ENTITIES.USER,
    entityId: user.id,
  });

  return toPublicUser(user);
};
