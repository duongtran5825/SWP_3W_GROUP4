import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  ensureUniqueContacts: vi.fn(),
  findUniqueOrThrow: vi.fn(),
  userUpdate: vi.fn(),
  auditCreate: vi.fn(),
}));

vi.mock('../../config/db.js', () => ({
  prisma: {
    $transaction: (callback) =>
      callback({
        user: {
          findUniqueOrThrow: mocks.findUniqueOrThrow,
          update: mocks.userUpdate,
        },
        auditLog: { create: mocks.auditCreate },
      }),
  },
}));
vi.mock('../../common/utils/account-contacts.js', () => ({
  ensureUniqueContacts: mocks.ensureUniqueContacts,
}));

const { updateOwn } = await import('./member-own.service.js');

describe('memberOwnService.updateOwn', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('cập nhật hồ sơ chính chủ, ghi audit log before/after và ẩn passwordHash', async () => {
    mocks.ensureUniqueContacts.mockResolvedValue();
    mocks.findUniqueOrThrow.mockResolvedValue({
      fullName: 'Tên Cũ',
      email: 'old@example.com',
      phone: '0901111111',
    });
    mocks.userUpdate.mockResolvedValue({
      id: 7,
      fullName: 'Tên Mới',
      email: 'new@example.com',
      phone: '0902222222',
      status: 'ACTIVE',
      passwordHash: 'secret',
      tokenVersion: 0,
      roleId: 4,
      role: { id: 4, code: 'MEMBER', name: 'Hội viên', isDefault: true },
    });
    mocks.auditCreate.mockResolvedValue({ id: 1 });

    const result = await updateOwn(
      { id: 7 },
      { fullName: 'Tên Mới', phone: '0902222222', email: 'new@example.com' },
    );

    expect(mocks.ensureUniqueContacts).toHaveBeenCalledWith(
      { fullName: 'Tên Mới', phone: '0902222222', email: 'new@example.com' },
      7,
      expect.any(Object),
    );
    expect(mocks.userUpdate).toHaveBeenCalledWith({
      where: { id: 7 },
      data: { fullName: 'Tên Mới', phone: '0902222222', email: 'new@example.com' },
      include: { role: { select: { id: true, code: true, name: true, isDefault: true } } },
    });
    expect(mocks.auditCreate).toHaveBeenCalledWith({
      data: {
        userId: 7,
        action: 'UPDATE',
        entity: 'User',
        entityId: '7',
        meta: {
          before: { fullName: 'Tên Cũ', email: 'old@example.com', phone: '0901111111' },
          after: { fullName: 'Tên Mới', email: 'new@example.com', phone: '0902222222' },
        },
      },
    });
    expect(result.fullName).toBe('Tên Mới');
    expect(result.email).toBe('new@example.com');
    expect(result).not.toHaveProperty('passwordHash');
    expect(result).not.toHaveProperty('tokenVersion');
  });
});
