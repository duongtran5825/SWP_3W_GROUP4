import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  findFirst: vi.fn(),
  comparePassword: vi.fn(),
  checkLoginAttempt: vi.fn(),
  loginKey: vi.fn(),
  signAccessToken: vi.fn(),
}));

vi.mock('../../config/db.js', () => ({
  Enums: { UserStatus: { ACTIVE: 'ACTIVE' } },
  prisma: { user: { findFirst: mocks.findFirst } },
}));
vi.mock('../../common/utils/password.js', () => ({ comparePassword: mocks.comparePassword }));
vi.mock('../../common/utils/jwt.js', () => ({ signAccessToken: mocks.signAccessToken }));
vi.mock('../../common/utils/account-contacts.js', () => ({ ensureUniqueContacts: vi.fn() }));
vi.mock('../../common/utils/audit.js', () => ({ recordAudit: vi.fn() }));
vi.mock('./login-lock.service.js', () => ({
  checkLoginAttempt: mocks.checkLoginAttempt,
  loginKey: mocks.loginKey,
}));

const { login } = await import('./auth.service.js');

describe('authService.login failure cases', () => {
  beforeEach(() => vi.clearAllMocks());

  it('uses the same invalid-credentials response for an unknown email and records a failed attempt', async () => {
    mocks.findFirst.mockResolvedValue(null);
    mocks.loginKey.mockReturnValue('hashed-identifier');

    await expect(
      login({ email: 'unknown@example.com', password: 'bad-password' }),
    ).rejects.toMatchObject({
      message: 'Email, số điện thoại hoặc mật khẩu không đúng',
    });

    expect(mocks.checkLoginAttempt).toHaveBeenCalledWith('hashed-identifier', false);
    expect(mocks.signAccessToken).not.toHaveBeenCalled();
  });

  it('rejects a correct password when the account is inactive', async () => {
    mocks.findFirst.mockResolvedValue({ id: 14, passwordHash: 'stored-hash', status: 'LOCKED' });
    mocks.comparePassword.mockResolvedValue(true);
    mocks.loginKey.mockReturnValue('account-key');

    await expect(
      login({ email: 'locked@example.com', password: 'correct-password' }),
    ).rejects.toMatchObject({
      message: 'Tài khoản đã bị khoá',
    });

    expect(mocks.checkLoginAttempt).toHaveBeenCalledWith('account-key', true);
    expect(mocks.signAccessToken).not.toHaveBeenCalled();
  });
});
