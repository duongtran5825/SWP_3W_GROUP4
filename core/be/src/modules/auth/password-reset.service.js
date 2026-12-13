import { createHash, randomBytes } from 'node:crypto';
import { SETTING_KEYS } from '@scms/shared';
import { ApiError } from '../../common/errors/api-error.js';
import { sendMail } from '../../common/mail/mailer.js';
import { logger } from '../../config/logger.js';
import { env, isDev } from '../../config/env.js';
import { hashPassword } from '../../common/utils/password.js';
import { prisma } from '../../config/db.js';
import { PASSWORD_RESET, TIME } from '../../constants/index.js';
import { settingService } from '../setting/setting.service.js';
import { lockEmailAccount } from './email-token.service.js';
import { resetLoginThrottle } from './login-lock.service.js';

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

// Kiểm tra lại địa chỉ dưới cùng khóa với luồng đổi email trước khi cấp liên kết đặt lại.
const saveResetToken = (user, { tokenHash, ttlMinutes, cooldownSeconds }) =>
  prisma.$transaction(async (tx) => {
    await lockEmailAccount(tx, user.id);
    const current = await tx.user.findUnique({ where: { id: user.id }, select: { email: true } });
    if (current?.email !== user.email) return false;
    const latest = await tx.password_reset_tokens.findFirst({
      where: { user_id: user.id },
      orderBy: { created_at: 'desc' },
    });
    const now = new Date();
    if (
      latest &&
      now.getTime() - latest.created_at.getTime() < cooldownSeconds * TIME.MS_PER_SECOND
    )
      return false;
    await tx.password_reset_tokens.updateMany({
      where: { user_id: user.id, used_at: null },
      data: { used_at: now },
    });
    await tx.password_reset_tokens.create({
      data: {
        user_id: user.id,
        token_hash: tokenHash,
        expires_at: new Date(now.getTime() + ttlMinutes * TIME.MS_PER_MINUTE),
      },
    });
    return true;
  });

/** Gửi liên kết một lần; phản hồi không tiết lộ email có khớp tài khoản hay không. */
export const requestPasswordReset = async ({ email }) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user?.email) return;

  const cooldownSeconds = Number(
    await settingService.getValue(SETTING_KEYS.EMAIL_VERIFICATION_RESEND_COOLDOWN_SECONDS),
  );
  const token = randomBytes(PASSWORD_RESET.TOKEN_BYTES).toString('hex');
  const ttlMinutes = Number(await settingService.getValue(SETTING_KEYS.PASSWORD_RESET_TTL_MINUTES));
  const tokenHash = hashResetToken(token);
  if (!(await saveResetToken(user, { tokenHash, ttlMinutes, cooldownSeconds }))) return;

  const resetUrl = new URL(PASSWORD_RESET.RESET_PATH, env.APP_BASE_URL);
  resetUrl.searchParams.set('token', token);
  try {
    await sendMail({
      to: user.email,
      subject: 'Đặt lại mật khẩu Sports Center',
      text: `Chào ${user.fullName || 'bạn'}, mở liên kết sau để đặt lại mật khẩu: ${resetUrl}. Liên kết có hiệu lực trong ${ttlMinutes} phút.`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f4f4f5;">
          <div style="max-width: 500px; margin: 0 auto; background: white; padding: 24px; border-radius: 8px; border: 1px solid #e4e4e7;">
            <h2 style="color: #0284c7; margin-top: 0;">Sports Center Management System</h2>
            <p>Thân gửi <strong>${user.fullName || 'Hội viên'}</strong>,</p>
            <p>Hệ thống nhận được yêu cầu đặt lại mật khẩu cho tài khoản <code>${user.email}</code>.</p>
            <div style="margin: 24px 0;">
              <a href="${resetUrl}" style="background-color: #0284c7; color: white; padding: 12px 20px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">Đặt Lại Mật Khẩu Ngay</a>
            </div>
            <p style="font-size: 12px; color: #71717a;">Liên kết này có hiệu lực trong ${ttlMinutes} phút. Nếu bạn không yêu cầu, vui lòng bỏ qua email này.</p>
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
  await prisma.$transaction(async (tx) => {
    await lockEmailAccount(tx, record.user_id);
    const now = new Date();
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
    await resetLoginThrottle(tx, record.user_id);
  });
};
