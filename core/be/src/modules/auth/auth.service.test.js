import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  ensureUniqueContacts: vi.fn(),
  roleFindFirst: vi.fn(),
  userCreate: vi.fn(),
  userUpdate: vi.fn(),
  hashPassword: vi.fn(),
  recordAudit: vi.fn(),
}));

vi.mock('../../config/db.js', () => ({
  prisma: {
    role: { findFirst: mocks.roleFindFirst },
    user: { create: mocks.userCreate, update: mocks.userUpdate },
  },
}));
vi.mock('../../common/utils/account-contacts.js', () => ({
  ensureUniqueContacts: mocks.ensureUniqueContacts,
}));
vi.mock('../../common/utils/password.js', () => ({ hashPassword: mocks.hashPassword }));
vi.mock('../../common/utils/audit.js', () => ({ recordAudit: mocks.recordAudit }));

const { logout, register } = await import('./auth.service.js');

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
  });

  it('tạo user với role mặc định, ẩn passwordHash và ghi audit log', async () => {
    mocks.ensureUniqueContacts.mockResolvedValue();
    mocks.roleFindFirst.mockResolvedValue({ id: 4, code: 'MEMBER', isDefault: true });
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
    ).rejects.toThrow('Hệ thống chưa cấu hình vai trò mặc định cho đăng ký');
  });
});
