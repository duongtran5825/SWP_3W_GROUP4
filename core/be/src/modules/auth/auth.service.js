import { ERROR_CODES } from '@scms/shared';
import { StatusCodes } from 'http-status-codes';
import { ApiError } from '../../common/errors/api-error.js';
import { ensureUniqueContacts } from '../../common/utils/account-contacts.js';
import { recordAudit } from '../../common/utils/audit.js';
import { signAccessToken } from '../../common/utils/jwt.js';
import { comparePassword, hashPassword } from '../../common/utils/password.js';
import { Enums, prisma } from '../../config/db.js';
import { AUDIT_ACTIONS, ENTITIES } from '../../constants/index.js';
import { USER_WITH_ROLE, toPublicUser } from '../user/user.mapper.js';
import { getCodesByRoleId } from '../permission/permission.service.js';
import { checkLoginAttempt, loginKey } from './login-lock.service.js';

/**
 * Đăng nhập bằng email hoặc số điện thoại và mật khẩu (Màn 1 - Task S1-01).
 * @param {{ email: string, password: string }} credentials
 * @param {{ ip?: string }} [context]
 * @returns {Promise<{ accessToken: string, user: object }>}
 */
export const login = async ({ email, password }, { ip } = {}) => {
  const user = await prisma.user.findFirst({
    where: { OR: [{ email }, { phone: email }] },
    include: USER_WITH_ROLE,
  });
  const passwordOk = user && (await comparePassword(password, user.passwordHash));
  await checkLoginAttempt(loginKey(user, email), Boolean(passwordOk));
  if (!passwordOk) {
    throw ApiError.unauthorized(
      'Email, số điện thoại hoặc mật khẩu không đúng',
      ERROR_CODES.INVALID_CREDENTIALS,
    );
  }
  if (user.status !== Enums.UserStatus.ACTIVE) {
    throw ApiError.forbidden('Tài khoản đã bị khoá', ERROR_CODES.ACCOUNT_INACTIVE);
  }

  // Tài khoản có email phải xác minh mới vào được hệ thống (tài khoản chỉ có SĐT không có email).
  if (user.email && !user.emailVerifiedAt) {
    throw new ApiError(
      StatusCodes.FORBIDDEN,
      ERROR_CODES.EMAIL_NOT_VERIFIED,
      'Email chưa được xác minh. Vui lòng mở liên kết trong email hoặc liên hệ trung tâm để được hỗ trợ.',
      { email: user.email },
    );
  }

  const accessToken = signAccessToken({ sub: user.id, version: user.tokenVersion });
  recordAudit({
    userId: user.id,
    action: AUDIT_ACTIONS.LOGIN,
    entity: ENTITIES.USER,
    entityId: user.id,
    ip,
  });
  return { accessToken, user: toPublicUser(user) };
};

/**
 * Tải tài khoản công khai và bộ quyền hiện tại của phiên.
 * @param {number} userId
 * @returns {Promise<{ user: object, permissions: string[] }>}
 */
export const getMe = async (userId) => {
  const user = await prisma.user.findUnique({ where: { id: userId }, include: USER_WITH_ROLE });
  if (!user) throw ApiError.unauthorized('Tài khoản không tồn tại');
  const permissions = await getCodesByRoleId(user.roleId);
  return { user: toPublicUser(user), permissions: [...permissions] };
};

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
