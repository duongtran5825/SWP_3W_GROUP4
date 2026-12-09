import { HTTP_STATUS } from '@/constants';

const VERIFY_TOKEN_PATTERN = /^[a-f\d]{64}$/i;
const SERVER_ERROR_MIN = 500;

/** Chuẩn hóa email trước khi gửi yêu cầu gửi lại thư xác minh. */
export const normalizeVerificationEmail = (email) =>
  String(email ?? '')
    .trim()
    .toLowerCase();

/** Kiểm tra định dạng token hex 64 ký tự trước khi gọi API xác minh email. */
export const isValidVerificationTokenFormat = (token) =>
  typeof token === 'string' && VERIFY_TOKEN_PATTERN.test(token.trim());

/** Phân biệt lỗi mạng / giới hạn tần suất / máy chủ để cho phép thử lại. */
export const isRetryableVerificationError = (error) =>
  !error?.status ||
  error.status === HTTP_STATUS.TOO_MANY_REQUESTS ||
  error.status >= SERVER_ERROR_MIN;

/** Chuẩn hóa tiêu đề và mô tả khi xác minh hoặc đổi email thành công. */
export const resolveVerifySuccessContent = (responseData) => {
  if (responseData?.emailChanged) {
    return {
      title: 'Đã xác nhận email mới',
      description: 'Email của tài khoản đã được cập nhật và xác minh thành công.',
    };
  }
  return {
    title: 'Xác minh email thành công',
    description: 'Email của bạn đã được xác minh. Bạn có thể đăng nhập vào hệ thống ngay bây giờ.',
  };
};
