import { ERROR_CODES, SETTING_KEYS } from '@scms/shared';
import { StatusCodes } from 'http-status-codes';
import { ApiError } from '../../common/errors/api-error.js';
import { buildEmailChangeEmail, buildVerificationEmail } from '../../common/mail/mail-templates.js';
import { sendMail } from '../../common/mail/mailer.js';
import { Enums, prisma } from '../../config/db.js';
import { isDev } from '../../config/env.js';
import { logger } from '../../config/logger.js';
import { AUDIT_ACTIONS, EMAIL_VERIFICATION, ENTITIES } from '../../constants/index.js';
import * as settingService from '../setting/setting.service.js';
import {
  buildLink,
  claimToken,
  findUsableToken,
  hashToken,
  invalidTokenError,
  isInCooldown,
  issueToken,
  lockEmailAccount,
  verifiedEmailChange,
} from './email-token.service.js';

const { VERIFY_EMAIL, CHANGE_EMAIL } = Enums.EmailTokenPurpose;

/**
 * Tạo token xác minh rồi gửi email. Chỉ gửi khi user có email, đang ACTIVE, chưa xác minh
 * và không ở trong thời gian chờ.
 * @param {{ id: number, email: string|null, fullName: string, status: string, emailVerifiedAt: Date|null }} user
 * @returns {Promise<boolean>} true nếu đã phát hành token và gọi gửi mail
 */
export const sendVerificationEmail = async (user) => {
  if (!user.email || user.emailVerifiedAt || user.status !== Enums.UserStatus.ACTIVE) return false;
  if (await isInCooldown(user.id, VERIFY_EMAIL)) return false;
  const { token, ttlMinutes } = await issueToken({
    userId: user.id,
    email: user.email,
    purpose: VERIFY_EMAIL,
    ttlSettingKey: SETTING_KEYS.EMAIL_VERIFICATION_TTL_MINUTES,
  });
  const centerName = await settingService.getValue(SETTING_KEYS.CENTER_NAME);
  await sendMail({
    to: user.email,
    ...buildVerificationEmail({
      fullName: user.fullName,
      link: buildLink(EMAIL_VERIFICATION.VERIFY_PATH, token),
      ttlMinutes,
      centerName,
    }),
  });
  return true;
};

/**
 * Gửi email xác minh mà không làm hỏng luồng gọi.
 * @param {Parameters<typeof sendVerificationEmail>[0]} user
 */
export const trySendVerificationEmail = async (user) => {
  try {
    await sendVerificationEmail(user);
  } catch (err) {
    logger.error({ err, userId: user.id }, 'Gửi email xác minh thất bại');
  }
};

/**
 * Gửi lại email xác minh. Luôn thành công với caller để không lộ email nào đã đăng ký.
 * @param {{ email: string }} data
 */
export const requestVerification = async ({ email }) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (user) await trySendVerificationEmail(user);
};

/** Chuẩn bị liên kết trong transaction đã khóa tài khoản. Mail chỉ gửi sau commit. */
export const prepareEmailChange = async (tx, userId, newEmail) => {
  if (await isInCooldown(userId, CHANGE_EMAIL, tx)) {
    if ((await getPendingEmail(userId, tx)) === newEmail) return null;
    throw new ApiError(
      StatusCodes.TOO_MANY_REQUESTS,
      ERROR_CODES.RATE_LIMITED,
      'Vui lòng đợi trước khi yêu cầu gửi liên kết xác nhận email mới',
    );
  }
  const issued = await issueToken(
    {
      userId,
      email: newEmail,
      purpose: CHANGE_EMAIL,
      ttlSettingKey: SETTING_KEYS.EMAIL_VERIFICATION_TTL_MINUTES,
    },
    tx,
  );
  return { ...issued, email: newEmail };
};

/** Chỉ thu hồi đúng token của lần gửi thất bại để người dùng có thể gửi lại. */
export const deliverEmailChange = async (user, { email, token, ttlMinutes }) => {
  try {
    const centerName = await settingService.getValue(SETTING_KEYS.CENTER_NAME);
    const result = await sendMail({
      to: email,
      sensitive: !isDev,
      ...buildEmailChangeEmail({
        fullName: user.fullName,
        link: buildLink(EMAIL_VERIFICATION.VERIFY_PATH, token),
        ttlMinutes,
        centerName,
      }),
    });
    if (result.delivered || isDev) return true;
  } catch {
    logger.error({ userId: user.id }, 'Gửi email xác nhận đổi email thất bại');
  }
  await prisma.emailVerificationToken.deleteMany({
    where: { tokenHash: hashToken(token), usedAt: null },
  });
  return false;
};

/** Email mới đang chờ xác nhận của user. */
export const getPendingEmail = async (userId, db = prisma) => {
  const pending = await db.emailVerificationToken.findFirst({
    where: { userId, purpose: CHANGE_EMAIL, usedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: 'desc' },
    select: { email: true },
  });
  return pending?.email ?? null;
};

const applyVerification = async (tx, record, currentEmail, verifiedAt) => {
  if (record.purpose === VERIFY_EMAIL) {
    if (currentEmail !== record.email) throw invalidTokenError();
    await tx.user.update({ where: { id: record.userId }, data: { emailVerifiedAt: verifiedAt } });
    return;
  }
  const taken = await tx.user.findFirst({
    where: { email: record.email, NOT: { id: record.userId } },
    select: { id: true },
  });
  if (taken) throw ApiError.conflict('Email này đã được tài khoản khác sử dụng');
  await tx.user.update({
    where: { id: record.userId },
    data: verifiedEmailChange(record.email, verifiedAt),
  });
};

/**
 * Xác nhận token xác minh hoặc đổi email.
 * @param {{ token: string }} data
 * @returns {Promise<{ verifiedAt: Date, emailChanged: boolean }>}
 */
export const confirmVerification = async ({ token }) => {
  const record = await findUsableToken(token, [VERIFY_EMAIL, CHANGE_EMAIL]);
  return prisma.$transaction(async (tx) => {
    await lockEmailAccount(tx, record.userId);
    const user = await tx.user.findUnique({
      where: { id: record.userId },
      select: { email: true, status: true },
    });
    if (user?.status !== Enums.UserStatus.ACTIVE) throw invalidTokenError();
    const verifiedAt = new Date();
    await claimToken(tx, record, verifiedAt);
    await applyVerification(tx, record, user.email, verifiedAt);
    const emailChanged = record.purpose === CHANGE_EMAIL;
    await tx.auditLog.create({
      data: {
        userId: record.userId,
        action: AUDIT_ACTIONS.UPDATE,
        entity: ENTITIES.USER,
        entityId: String(record.userId),
        meta: emailChanged
          ? { emailChanged: true, before: user.email, after: record.email }
          : { emailVerified: true },
      },
    });
    return { verifiedAt, emailChanged };
  });
};
