import { createHash } from 'node:crypto';
import {
  ERROR_CODES,
  getSettingValidationError,
  SETTING_DEFINITIONS,
  SETTING_KEYS as K,
} from '@scms/shared';
import { StatusCodes } from 'http-status-codes';
import { ApiError } from '../../common/errors/api-error.js';
import { Enums, prisma } from '../../config/db.js';
import { TIME } from '../../constants/index.js';
import { settingService } from '../setting/setting.service.js';

const getSettingNumber = async (key) => {
  const definition = SETTING_DEFINITIONS.find((item) => item.key === key);
  const value = String(await settingService.getValue(key));
  return Number(getSettingValidationError(definition, value) ? definition.defaultValue : value);
};

/** Email và SĐT của cùng tài khoản dùng chung bộ đếm; định danh lạ có bộ đếm riêng. */
export const loginKey = (user, identifier) =>
  createHash('sha256')
    .update(user ? `user:${user.id}` : `unknown:${identifier.trim().toLowerCase()}`)
    .digest('hex');

const throwLocked = (lockedUntil) => {
  throw new ApiError(
    StatusCodes.TOO_MANY_REQUESTS,
    ERROR_CODES.LOGIN_TEMPORARILY_LOCKED,
    'Đã thử đăng nhập sai nhiều lần. Vui lòng chờ hoặc dùng Quên mật khẩu.',
    { lockedUntil: lockedUntil.toISOString() },
  );
};

/** Chặn yêu cầu đã bị khóa trước khi kiểm tra bcrypt. */
export const assertLoginNotLocked = async (key) => {
  const row = await prisma.loginThrottle.findUnique({
    where: { key },
    select: { lockedUntil: true },
  });
  if (row?.lockedUntil > new Date()) throwLocked(row.lockedUntil);
};

/** BR-02: kiểm tra lại khóa và cập nhật bộ đếm dưới cùng một khóa hàng. */
export const checkLoginAttempt = async (key, passwordOk, user) => {
  const [limit, minutes] = await Promise.all([
    getSettingNumber(K.LOGIN_MAX_FAILED_ATTEMPTS),
    getSettingNumber(K.LOGIN_LOCK_MINUTES),
  ]);
  const result = await prisma.$transaction(
    async (tx) => {
      // InnoDB khóa độc quyền cả khi hai yêu cầu đồng thời tạo bộ đếm lần đầu.
      await tx.$executeRaw`INSERT INTO login_throttles (throttle_key) VALUES (${key})
        ON DUPLICATE KEY UPDATE throttle_key = throttle_key`;
      const row = await tx.loginThrottle.findUniqueOrThrow({ where: { key } });
      const now = new Date();
      if (row.lockedUntil > now) return { lockedUntil: row.lockedUntil };

      // Không đếm lại lượt đang xử lý nếu phiên bản tài khoản đã đổi trong lúc so mật khẩu.
      if (user) {
        const current = await tx.user.findUnique({
          where: { id: user.id },
          select: { tokenVersion: true },
        });
        if (!current || current.tokenVersion !== user.tokenVersion) return { accepted: false };
      }
      const attempts = passwordOk ? 0 : (row.lockedUntil ? 0 : row.attempts) + 1;
      const until =
        attempts >= limit ? new Date(now.getTime() + minutes * TIME.MS_PER_MINUTE) : null;
      await tx.loginThrottle.update({ where: { key }, data: { attempts, lockedUntil: until } });
      return { accepted: passwordOk, lockedUntil: until };
    },
    { isolationLevel: Enums.TransactionIsolationLevel.ReadCommitted },
  );
  if (result.lockedUntil) throwLocked(result.lockedUntil);
  return result.accepted;
};

/** Mở khóa cùng transaction khi chủ tài khoản xác nhận đặt lại mật khẩu. */
export const resetLoginThrottle = (tx, userId) =>
  tx.loginThrottle.updateMany({
    where: { key: loginKey({ id: userId }) },
    data: { attempts: 0, lockedUntil: null },
  });
