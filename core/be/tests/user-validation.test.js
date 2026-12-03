import { describe, expect, it } from 'vitest';
import { createUserSchema } from '../src/modules/user/user.validation.js';

describe('createUserSchema', () => {
  it('normalizes email and Vietnamese phone format', () => {
    const result = createUserSchema.body.safeParse({
      email: '  STAFF@EXAMPLE.COM ',
      password: 'Staff@123',
      fullName: '  Nguyễn Văn Nhân  ',
      phone: '+84912345678',
      roleId: '2',
    });

    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({
      email: 'staff@example.com',
      phone: '0912345678',
      roleId: 2,
    });
  });

  it('rejects invalid required fields', () => {
    const result = createUserSchema.body.safeParse({
      email: 'invalid',
      password: 'short',
      fullName: 'A',
      roleId: 0,
    });

    expect(result.success).toBe(false);
  });
});
