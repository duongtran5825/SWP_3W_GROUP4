import { createHash, randomBytes } from 'node:crypto';
import { ERROR_CODES, SETTING_KEYS } from '@scms/shared';
import { StatusCodes } from 'http-status-codes';
import { ApiError } from '../../common/errors/api-error.js';
import { sendMail } from '../../common/mail/mailer.js';
import { logger } from '../../config/logger.js';
import { env, isDev } from '../../config/env.js';
import { ensureUniqueContacts } from '../../common/utils/account-contacts.js';
import { recordAudit } from '../../common/utils/audit.js';
import { signAccessToken } from '../../common/utils/jwt.js';
import { comparePassword, DUMMY_PASSWORD_HASH, hashPassword } from '../../common/utils/password.js';
import { Enums, prisma } from '../../config/db.js';
import { AUDIT_ACTIONS, ENTITIES, PASSWORD_RESET, TIME } from '../../constants/index.js';
import { USER_WITH_ROLE, toPublicUser } from '../user/user.mapper.js';
import { settingService } from '../setting/setting.service.js';
import { assertLoginNotLocked, checkLoginAttempt, loginKey } from './login-lock.service.js';

const INVALID_LOGIN_MESSAGE = 'Email, số điện thoại hoặc mật khẩu không đúng';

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
  const key = loginKey(user, email);
  await assertLoginNotLocked(key);
  const matches = await comparePassword(password, user?.passwordHash ?? DUMMY_PASSWORD_HASH);
  if (!(await checkLoginAttempt(key, Boolean(user && matches), user))) {
    throw ApiError.unauthorized(INVALID_LOGIN_MESSAGE, ERROR_CODES.INVALID_CREDENTIALS);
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

const TOKEN_INVALID_MESSAGE = 'Liên kết đặt lại không hợp lệ hoặc đã hết hạn';
const hashResetToken = (token) => createHash('sha256').update(token).digest('hex');

async function findUsableResetToken(token, now = new Date()) {
  const record = await prisma.password_reset_tokens.findUnique({
    where: { token_hash: hashResetToken(token) },
  });
  if (!record || record.used_at || record.expires_at <= now)
    throw ApiError.badRequest(TOKEN_INVALID_MESSAGE);
  return record;
}

/**
 * Thu hồi tất cả access token hiện tại của tài khoản bằng cách tăng tokenVersion.
 * @param {number} userId
 * @returns {Promise<void>}
 */
export const logout = async (userId) => {
  await prisma.user.update({
    where: { id: userId },
    data: { tokenVersion: { increment: 1 } },
    select: { id: true },
  });
};

/**
 * Đổi mật khẩu cho tài khoản đã xác thực, thu hồi access token và token reset còn hạn.
 * @param {number} userId
 * @param {{ currentPassword: string, password: string }} credentials
 * @returns {Promise<void>}
 */
export const changePassword = async (userId, { currentPassword, password }) => {
  if (currentPassword === password) {
    throw ApiError.badRequest('Mật khẩu mới phải khác mật khẩu hiện tại');
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, passwordHash: true },
  });
  if (!user) throw ApiError.notFound('Không tìm thấy tài khoản');
  if (!(await comparePassword(currentPassword, user.passwordHash))) {
    throw ApiError.badRequest('Mật khẩu hiện tại không đúng');
  }

  const passwordHash = await hashPassword(password);
  const now = new Date();
  await prisma.$transaction(async (tx) => {
    const updated = await tx.user.updateMany({
      where: { id: user.id, passwordHash: user.passwordHash },
      data: { passwordHash, tokenVersion: { increment: 1 } },
    });
    if (updated.count !== 1) {
      throw ApiError.conflict('Mật khẩu đã được thay đổi. Vui lòng đăng nhập lại.');
    }

    await tx.password_reset_tokens.updateMany({
      where: { user_id: user.id, used_at: null },
      data: { used_at: now },
    });
  });

  recordAudit({
    userId: user.id,
    action: AUDIT_ACTIONS.UPDATE,
    entity: ENTITIES.USER,
    entityId: user.id,
  });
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

/** Gửi liên kết một lần; phản hồi không tiết lộ email có khớp tài khoản hay không. */
export const requestPasswordReset = async ({ email }) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user?.email) return;

  const cooldownSeconds = Number(
    await settingService.getValue(SETTING_KEYS.EMAIL_VERIFICATION_RESEND_COOLDOWN_SECONDS),
  );
  const latest = await prisma.password_reset_tokens.findFirst({
    where: { user_id: user.id },
    orderBy: { created_at: 'desc' },
  });
  const now = new Date();
  if (latest && now.getTime() - latest.created_at.getTime() < cooldownSeconds * TIME.MS_PER_SECOND)
    return;

  const token = randomBytes(PASSWORD_RESET.TOKEN_BYTES).toString('hex');
  const ttlMinutes = Number(await settingService.getValue(SETTING_KEYS.PASSWORD_RESET_TTL_MINUTES));
  const tokenHash = hashResetToken(token);
  const expiresAt = new Date(now.getTime() + ttlMinutes * TIME.MS_PER_MINUTE);
  await prisma.password_reset_tokens.updateMany({
    where: { user_id: user.id, used_at: null },
    data: { used_at: now },
  });
  await prisma.password_reset_tokens.create({
    data: { user_id: user.id, token_hash: tokenHash, expires_at: expiresAt },
  });

  const resetUrl = new URL(PASSWORD_RESET.RESET_PATH, env.APP_BASE_URL);
  resetUrl.searchParams.set('token', token);
  logger.info({ resetUrl: resetUrl.toString(), token }, 'Dev Mode: Link đặt lại mật khẩu');
  try {
    await sendMail({
      to: user.email,
      subject: 'Đặt lại mật khẩu Sports Center',
      text: `Chào ${user.fullName || 'bạn'}, mở liên kết sau để đặt lại mật khẩu: ${resetUrl}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f4f4f5;">
          <div style="max-width: 500px; margin: 0 auto; background: white; padding: 24px; border-radius: 8px; border: 1px solid #e4e4e7;">
            <h2 style="color: #0284c7; margin-top: 0;">Sports Center Management System</h2>
            <p>Thân gửi <strong>${user.fullName || 'Hội viên'}</strong>,</p>
            <p>Hệ thống nhận được yêu cầu đặt lại mật khẩu cho tài khoản <code>${user.email}</code>.</p>
            <div style="margin: 24px 0;">
              <a href="${resetUrl}" style="background-color: #0284c7; color: white; padding: 12px 20px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">Đặt Lại Mật Khẩu Ngay</a>
            </div>
            <p style="font-size: 12px; color: #71717a;">Liên kết này có hiệu lực trong 15 phút. Nếu bạn không yêu cầu, vui lòng bỏ qua email này.</p>
          </div>
        </div>
      `,
      sensitive: true,
    });
  } catch {
    if (!isDev) {
      try {
        await prisma.password_reset_tokens.deleteMany({ where: { token_hash: tokenHash } });
      } catch {
        logger.error({ userId: user.id }, 'Không thể thu hồi token reset khi gửi email thất bại');
      }
      logger.error({ userId: user.id }, 'Không gửi được email đặt lại mật khẩu');
    }
  }
};

/** Xác nhận token còn hạn và chưa được sử dụng. */
export const validatePasswordReset = async (token) => {
  await findUsableResetToken(token);
};

/** Đổi mật khẩu và vô hiệu hóa các phiên đăng nhập cũ cùng token reset còn lại. */
export const confirmPasswordReset = async ({ token, password }) => {
  const record = await findUsableResetToken(token);
  const passwordHash = await hashPassword(password);
  const now = new Date();

  await prisma.$transaction(async (tx) => {
    const consumed = await tx.password_reset_tokens.updateMany({
      where: { id: record.id, used_at: null, expires_at: { gt: now } },
      data: { used_at: now },
    });
    if (consumed.count !== 1) throw ApiError.badRequest(TOKEN_INVALID_MESSAGE);

    await tx.user.update({
      where: { id: record.user_id },
      data: { passwordHash, tokenVersion: { increment: 1 } },
    });
    await tx.password_reset_tokens.updateMany({
      where: { user_id: record.user_id, id: { not: record.id }, used_at: null },
      data: { used_at: now },
    });
  });
};
