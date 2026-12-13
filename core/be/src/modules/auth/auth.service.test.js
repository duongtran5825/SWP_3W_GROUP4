import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  ensureUniqueContacts: vi.fn(),
  roleFindFirst: vi.fn(),
  roleFindUnique: vi.fn(),
  lockRole: vi.fn(),
  userFindUnique: vi.fn(),
  userCreate: vi.fn(),
  userUpdate: vi.fn(),
  userUpdateMany: vi.fn(),
  resetTokensUpdateMany: vi.fn(),
  transaction: vi.fn(),
  comparePassword: vi.fn(),
  hashPassword: vi.fn(),
  recordAudit: vi.fn(),
}));

vi.mock('../../config/db.js', () => ({
  Enums: { TransactionIsolationLevel: { ReadCommitted: 'ReadCommitted' } },
  prisma: {
    $transaction: mocks.transaction,
    role: { findFirst: mocks.roleFindFirst },
    user: {
      create: mocks.userCreate,
      findUnique: mocks.userFindUnique,
      update: mocks.userUpdate,
      updateMany: mocks.userUpdateMany,
    },
  },
}));
vi.mock('../../common/utils/account-contacts.js', () => ({
  ensureUniqueContacts: mocks.ensureUniqueContacts,
}));
vi.mock('../../common/utils/password.js', () => ({
  comparePassword: mocks.comparePassword,
  hashPassword: mocks.hashPassword,
}));
vi.mock('../../common/utils/audit.js', () => ({ recordAudit: mocks.recordAudit }));

const { changePassword, logout, register } = await import('./auth.service.js');
const { changePasswordSchema } = await import('./auth.validation.js');

const mockPasswordChangeTransaction = () =>
  mocks.transaction.mockImplementation((callback) =>
    callback({
      user: { updateMany: mocks.userUpdateMany },
      password_reset_tokens: { updateMany: mocks.resetTokensUpdateMany },
    }),
  );

describe('authService.logout', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('tăng tokenVersion để thu hồi các access token đang hoạt động', async () => {
    mocks.userUpdate.mockResolvedValue({ id: 10 });

    await logout(10);

    expect(mocks.userUpdate).toHaveBeenCalledWith({
      where: { id: 10 },
      data: { tokenVersion: { increment: 1 } },
      select: { id: true },
    });
  });
});

describe('authService.register', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.transaction.mockImplementation((callback) =>
      callback({
        $queryRaw: mocks.lockRole,
        role: { findFirst: mocks.roleFindFirst, findUnique: mocks.roleFindUnique },
        user: { create: mocks.userCreate },
      }),
    );
  });

  it('tạo user với role mặc định, ẩn passwordHash và ghi audit log', async () => {
    mocks.ensureUniqueContacts.mockResolvedValue();
    mocks.roleFindFirst.mockResolvedValue({ id: 4, code: 'MEMBER', isDefault: true });
    mocks.roleFindUnique.mockResolvedValue({
      id: 4,
      isDefault: true,
      isSystem: true,
      registrationEnabled: true,
      permissions: [],
    });
    mocks.hashPassword.mockResolvedValue('hashed-pw');
    mocks.userCreate.mockResolvedValue({
      id: 10,
      email: 'an@example.com',
      fullName: 'Nguyễn Văn An',
      phone: '0901234567',
      passwordHash: 'hashed-pw',
      tokenVersion: 0,
      roleId: 4,
      role: { id: 4, code: 'MEMBER', name: 'Hội viên', isDefault: true },
    });

    const user = await register({
      email: 'an@example.com',
      password: 'Password@123',
      fullName: 'Nguyễn Văn An',
      phone: '0901234567',
    });

    expect(mocks.userCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          email: 'an@example.com',
          passwordHash: 'hashed-pw',
          roleId: 4,
        }),
      }),
    );
    expect(user).not.toHaveProperty('passwordHash');
    expect(user).not.toHaveProperty('tokenVersion');
    expect(mocks.recordAudit).toHaveBeenCalled();
  });

  it('báo lỗi businessRule khi chưa có role mặc định', async () => {
    mocks.ensureUniqueContacts.mockResolvedValue();
    mocks.roleFindFirst.mockResolvedValue(null);

    await expect(
      register({ email: 'an@example.com', password: 'Password@123', fullName: 'Nguyễn Văn An' }),
    ).rejects.toThrow('Đăng ký hội viên trực tuyến đang tắt');
    expect(mocks.userCreate).not.toHaveBeenCalled();
  });

  it('từ chối cấp quyền vượt phạm vi hội viên dù công tắc đang bật', async () => {
    mocks.roleFindFirst.mockResolvedValue({ id: 4 });
    mocks.roleFindUnique.mockResolvedValue({
      id: 4,
      isDefault: true,
      isSystem: true,
      registrationEnabled: true,
      permissions: [{ permission: { code: 'role.update' } }],
    });
    await expect(register({ email: 'an@example.com', password: 'Password@123' })).rejects.toThrow(
      'Đăng ký hội viên trực tuyến đang tắt',
    );
    expect(mocks.userCreate).not.toHaveBeenCalled();
  });
});

describe('authService.changePassword', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('updates the password, revokes old tokens, and audits the action', async () => {
    mocks.userFindUnique.mockResolvedValue({ id: 10, passwordHash: 'old-hash' });
    mocks.comparePassword.mockResolvedValue(true);
    mocks.hashPassword.mockResolvedValue('new-hash');
    mocks.userUpdateMany.mockResolvedValue({ count: 1 });
    mocks.resetTokensUpdateMany.mockResolvedValue({ count: 2 });
    mockPasswordChangeTransaction();

    await changePassword(10, { currentPassword: 'Old@12345', password: 'New@12345' });

    expect(mocks.userUpdateMany).toHaveBeenCalledWith({
      where: { id: 10, passwordHash: 'old-hash' },
      data: { passwordHash: 'new-hash', tokenVersion: { increment: 1 } },
    });
    expect(mocks.resetTokensUpdateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { user_id: 10, used_at: null },
        data: expect.objectContaining({ used_at: expect.any(Date) }),
      }),
    );
    expect(mocks.recordAudit).toHaveBeenCalledWith(
      expect.objectContaining({ userId: 10, entity: 'User', entityId: 10 }),
    );
  });

  it('rejects an incorrect current password without updating the account', async () => {
    mocks.userFindUnique.mockResolvedValue({ id: 10, passwordHash: 'old-hash' });
    mocks.comparePassword.mockResolvedValue(false);

    await expect(
      changePassword(10, { currentPassword: 'Wrong@12345', password: 'New@12345' }),
    ).rejects.toThrow('Mật khẩu hiện tại không đúng');

    expect(mocks.hashPassword).not.toHaveBeenCalled();
    expect(mocks.transaction).not.toHaveBeenCalled();
  });

  it('rejects a password update if the stored password changed concurrently', async () => {
    mocks.userFindUnique.mockResolvedValue({ id: 10, passwordHash: 'old-hash' });
    mocks.comparePassword.mockResolvedValue(true);
    mocks.hashPassword.mockResolvedValue('new-hash');
    mocks.userUpdateMany.mockResolvedValue({ count: 0 });
    mockPasswordChangeTransaction();

    await expect(
      changePassword(10, { currentPassword: 'Old@12345', password: 'New@12345' }),
    ).rejects.toThrow('Mật khẩu đã được thay đổi');

    expect(mocks.resetTokensUpdateMany).not.toHaveBeenCalled();
    expect(mocks.recordAudit).not.toHaveBeenCalled();
  });
});

describe('changePasswordSchema', () => {
  it('requires a valid new password that differs from the current password', () => {
    expect(
      changePasswordSchema.body.safeParse({
        currentPassword: 'Old@12345',
        password: 'New@12345',
      }).success,
    ).toBe(true);
    expect(
      changePasswordSchema.body.safeParse({
        currentPassword: 'Old@12345',
        password: 'Old@12345',
      }).success,
    ).toBe(false);
  });
});
