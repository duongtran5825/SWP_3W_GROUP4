import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  findFirst: vi.fn(),
  comparePassword: vi.fn(),
  assertLoginNotLocked: vi.fn(),
  checkLoginAttempt: vi.fn(),
  loginKey: vi.fn(),
  signAccessToken: vi.fn(),
}));

vi.mock('../../config/db.js', () => ({
  Enums: { UserStatus: { ACTIVE: 'ACTIVE' } },
  prisma: { user: { findFirst: mocks.findFirst } },
}));
vi.mock('../../common/utils/password.js', () => ({
  comparePassword: mocks.comparePassword,
  DUMMY_PASSWORD_HASH: 'dummy-hash',
}));
vi.mock('../../common/utils/jwt.js', () => ({ signAccessToken: mocks.signAccessToken }));
vi.mock('../../common/utils/account-contacts.js', () => ({ ensureUniqueContacts: vi.fn() }));
vi.mock('../../common/utils/audit.js', () => ({ recordAudit: vi.fn() }));
vi.mock('./login-lock.service.js', () => ({
  assertLoginNotLocked: mocks.assertLoginNotLocked,
  checkLoginAttempt: mocks.checkLoginAttempt,
  loginKey: mocks.loginKey,
}));

const { login } = await import('./auth.service.js');

describe('authService.login failure cases', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.checkLoginAttempt.mockImplementation(async (_key, passwordOk) => passwordOk);
  });

  it('uses the same invalid-credentials response for an unknown email and records a failed attempt', async () => {
    mocks.findFirst.mockResolvedValue(null);
    mocks.loginKey.mockReturnValue('hashed-identifier');

    await expect(
      login({ email: 'unknown@example.com', password: 'bad-password' }),
    ).rejects.toMatchObject({
      message: 'Email, số điện thoại hoặc mật khẩu không đúng',
    });

    expect(mocks.comparePassword).toHaveBeenCalledWith('bad-password', 'dummy-hash');
    expect(mocks.checkLoginAttempt).toHaveBeenCalledWith('hashed-identifier', false, null);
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

    expect(mocks.checkLoginAttempt).toHaveBeenCalledWith(
      'account-key',
      true,
      expect.objectContaining({ id: 14 }),
    );
    expect(mocks.signAccessToken).not.toHaveBeenCalled();
  });

  it('skips bcrypt and token signing while the login is already locked', async () => {
    mocks.findFirst.mockResolvedValue({ id: 14, passwordHash: 'stored-hash' });
    mocks.assertLoginNotLocked.mockRejectedValue(new Error('locked'));

    await expect(login({ email: 'locked@example.com', password: 'password' })).rejects.toThrow(
      'locked',
    );
    expect(mocks.comparePassword).not.toHaveBeenCalled();
    expect(mocks.signAccessToken).not.toHaveBeenCalled();
  });
});
