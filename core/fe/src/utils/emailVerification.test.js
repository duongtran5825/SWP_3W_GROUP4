import { describe, expect, it } from 'vitest';
import {
  isRetryableVerificationError,
  isValidVerificationTokenFormat,
  normalizeVerificationEmail,
  resolveVerifySuccessContent,
} from './emailVerification';

describe('emailVerification utils', () => {
  it('chuẩn hóa email và kiểm tra định dạng token 64 ký tự hex', () => {
    expect(normalizeVerificationEmail('  Bao@Example.COM ')).toBe('bao@example.com');
    expect(isValidVerificationTokenFormat('a'.repeat(64))).toBe(true);
    expect(isValidVerificationTokenFormat('A'.repeat(64))).toBe(true);
    expect(isValidVerificationTokenFormat('invalid-token')).toBe(false);
    expect(isValidVerificationTokenFormat('')).toBe(false);
  });

  it('phân biệt lỗi có thể thử lại với lỗi token không hợp lệ', () => {
    expect(isRetryableVerificationError(new Error('Network error'))).toBe(true);
    expect(isRetryableVerificationError({ status: 429 })).toBe(true);
    expect(isRetryableVerificationError({ status: 503 })).toBe(true);
    expect(isRetryableVerificationError({ status: 400 })).toBe(false);
  });

  it('trả đúng nội dung thông báo theo xác minh đăng ký và xác nhận đổi email', () => {
    expect(resolveVerifySuccessContent({ emailChanged: false }).title).toBe(
      'Xác minh email thành công',
    );
    expect(resolveVerifySuccessContent({ emailChanged: true }).title).toBe(
      'Đã xác nhận email mới',
    );
  });
});
