import { describe, expect, it } from 'vitest';
import { registerSchema } from './auth.validation.js';

describe('auth validation', () => {
  it('chuẩn hoá email và số điện thoại +84 khi đăng ký', () => {
    const result = registerSchema.body.parse({
      email: ' Member@Example.COM ',
      phone: '+84901234567',
      password: 'Password@123',
      fullName: 'Nguyễn Văn An',
    });
    expect(result.email).toBe('member@example.com');
    expect(result.phone).toBe('0901234567');
  });

  it('từ chối mật khẩu dưới 8 ký tự', () => {
    const result = registerSchema.body.safeParse({
      email: 'member@example.com',
      password: '123',
      fullName: 'Nguyễn Văn An',
    });
    expect(result.success).toBe(false);
  });
});
