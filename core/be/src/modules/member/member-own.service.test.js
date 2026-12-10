import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  ensureUniqueContacts: vi.fn(),
  findUniqueOrThrow: vi.fn(),
  userUpdate: vi.fn(),
  auditCreate: vi.fn(),
  profile: vi.fn(),
  lockAccount: vi.fn(),
  deleteTokens: vi.fn(),
  getPendingEmail: vi.fn(),
  prepareEmailChange: vi.fn(),
  deliverEmailChange: vi.fn(),
}));

vi.mock('../../config/db.js', () => ({
  Enums: {
    EnrollmentStatus: { BOOKED: 'BOOKED' },
    EmailTokenPurpose: { CHANGE_EMAIL: 'CHANGE_EMAIL' },
  },
  prisma: {
    user: { findUniqueOrThrow: mocks.profile },
    $transaction: (callback) =>
      callback({
        user: {
          findUniqueOrThrow: mocks.findUniqueOrThrow,
          update: mocks.userUpdate,
        },
        auditLog: { create: mocks.auditCreate },
        emailVerificationToken: { deleteMany: mocks.deleteTokens },
      }),
  },
}));
vi.mock('../../common/utils/account-contacts.js', () => ({
  ensureUniqueContacts: mocks.ensureUniqueContacts,
}));
vi.mock('../auth/email-token.service.js', () => ({ lockEmailAccount: mocks.lockAccount }));
vi.mock('../auth/email-verification.service.js', () => ({
  getPendingEmail: mocks.getPendingEmail,
  prepareEmailChange: mocks.prepareEmailChange,
  deliverEmailChange: mocks.deliverEmailChange,
}));

const { updateOwn } = await import('./member-own.service.js');

describe('memberOwnService.updateOwn', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.findUniqueOrThrow.mockResolvedValue({
      fullName: 'Tên Cũ',
      email: 'old@example.com',
      phone: '0901111111',
    });
    mocks.userUpdate.mockResolvedValue({
      id: 7,
      fullName: 'Tên Mới',
      email: 'old@example.com',
      phone: '0902222222',
    });
    mocks.profile.mockResolvedValue({
      id: 7,
      fullName: 'Tên Mới',
      email: 'old@example.com',
      phone: '0902222222',
      _count: { classEnrollments: 2 },
      passwordHash: 'test-hash',
      tokenVersion: 0,
    });
    mocks.getPendingEmail.mockResolvedValue(null);
  });

  it('giữ email gốc, trả email chờ và gửi xác nhận sau khi lưu hồ sơ', async () => {
    const request = { email: 'new@example.com' };
    mocks.prepareEmailChange.mockResolvedValue(request);
    mocks.getPendingEmail.mockResolvedValue(request.email);
    mocks.deliverEmailChange.mockResolvedValue(true);
    const result = await updateOwn(
      { id: 7 },
      { fullName: 'Tên Mới', phone: '0902222222', email: 'new@example.com' },
    );

    expect(mocks.ensureUniqueContacts).toHaveBeenCalledWith(
      { fullName: 'Tên Mới', phone: '0902222222', email: 'new@example.com' },
      7,
      expect.any(Object),
    );
    expect(mocks.userUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 7 },
        data: { fullName: 'Tên Mới', phone: '0902222222' },
      }),
    );
    expect(mocks.auditCreate).toHaveBeenCalledWith({
      data: {
        userId: 7,
        action: 'UPDATE',
        entity: 'User',
        entityId: '7',
        meta: {
          before: { fullName: 'Tên Cũ', email: 'old@example.com', phone: '0901111111' },
          after: { fullName: 'Tên Mới', email: 'old@example.com', phone: '0902222222' },
          emailChangeRequested: request.email,
        },
      },
    });
    expect(mocks.deliverEmailChange).toHaveBeenCalledWith(
      expect.objectContaining({ id: 7 }),
      request,
    );
    expect(result).toMatchObject({
      fullName: 'Tên Mới',
      email: 'old@example.com',
      pendingEmail: request.email,
      registeredCourseCount: 2,
      emailChangeDeliveryFailed: false,
    });
    expect(result).not.toHaveProperty('passwordHash');
    expect(result).not.toHaveProperty('tokenVersion');
  });

  it('chỉ hủy yêu cầu chờ khi gửi lại địa chỉ hiện tại', async () => {
    await updateOwn({ id: 7 }, { fullName: 'Tên Mới' });
    expect(mocks.deleteTokens).not.toHaveBeenCalled();
    await updateOwn({ id: 7 }, { email: 'old@example.com' });
    expect(mocks.deleteTokens).toHaveBeenCalledWith({
      where: { userId: 7, purpose: 'CHANGE_EMAIL', usedAt: null },
    });
    expect(mocks.deliverEmailChange).not.toHaveBeenCalled();
  });

  it('báo không gửi được liên kết và giữ địa chỉ gốc nếu mail thất bại', async () => {
    mocks.prepareEmailChange.mockResolvedValue({ email: 'new@example.com' });
    mocks.deliverEmailChange.mockResolvedValue(false);
    const result = await updateOwn({ id: 7 }, { email: 'new@example.com' });
    expect(result).toMatchObject({
      email: 'old@example.com',
      pendingEmail: null,
      emailChangeDeliveryFailed: true,
    });
  });
});
