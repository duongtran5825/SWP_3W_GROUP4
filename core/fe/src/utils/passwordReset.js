import { HTTP_STATUS } from '@/constants';

const RESET_TOKEN_PATTERN = /^[a-f\d]{64}$/i;
const SERVER_ERROR_MIN = 500;

/** Chuẩn hóa email trước khi gửi yêu cầu đặt lại mật khẩu. */
export const normalizeResetEmail = (email) =>
  String(email ?? '')
    .trim()
    .toLowerCase();

/** Kiểm tra định dạng token hex 64 ký tự trước khi gọi API xác thực liên kết. */
export const isValidResetTokenFormat = (token) =>
  typeof token === 'string' && RESET_TOKEN_PATTERN.test(token.trim());

/** Phân biệt lỗi mạng / giới hạn tần suất / máy chủ để cho phép người dùng thử lại. */
export const isRetryableResetError = (error) =>
  !error?.status ||
  error.status === HTTP_STATUS.TOO_MANY_REQUESTS ||
  error.status >= SERVER_ERROR_MIN;
