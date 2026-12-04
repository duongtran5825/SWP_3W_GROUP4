import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  findFirstRole: vi.fn(),
  findFirstUser: vi.fn(),
  findManyEnrollments: vi.fn(),
  updateUser: vi.fn(),
  ensureUniqueContacts: vi.fn(),
  recordAudit: vi.fn(),
}));

vi.mock('../../common/utils/account-contacts.js', () => ({
  ensureUniqueContacts: mocks.ensureUniqueContacts,
}));
vi.mock('../../common/utils/audit.js', () => ({ recordAudit: mocks.recordAudit }));
vi.mock('../../config/db.js', () => ({
  Enums: {
    EnrollmentStatus: { BOOKED: 'BOOKED' },
    WaitlistStatus: { WAITING: 'WAITING', OFFERED: 'OFFERED' },
    ClassStatus: { OPEN: 'OPEN', CLOSED: 'CLOSED' },
    UserStatus: { ACTIVE: 'ACTIVE' },
  },
  prisma: {
    role: { findFirst: mocks.findFirstRole },
    user: { findFirst: mocks.findFirstUser, update: mocks.updateUser },
    classEnrollment: { findMany: mocks.findManyEnrollments },
  },
}));

const { getById, update } = await import('./member.service.js');

describe('memberService.getById (Task S1-32)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lấy chi tiết hội viên và danh sách đăng ký khóa học', async () => {
    mocks.findFirstRole.mockResolvedValue({ id: 4, code: 'MEMBER', isDefault: true });
    mocks.findFirstUser.mockResolvedValue({
      id: 15,
      fullName: 'Nguyễn Văn An',
      email: 'an@example.com',
      phone: '0912345678',
      status: 'ACTIVE',
      passwordHash: 'secret',
      roleId: 4,
      role: { id: 4, code: 'MEMBER', name: 'Hội viên', isDefault: true },
    });
    mocks.findManyEnrollments.mockResolvedValue([
      {
        id: 101,
        memberId: 15,
        classId: 1,
        status: 'BOOKED',
        enrolledAt: new Date('2026-12-01'),
        gymClass: { id: 1, name: 'Lớp Yoga Cơ Bản', description: 'Yoga cho người mới' },
      },
    ]);

    const result = await getById(15);

    expect(mocks.findFirstRole).toHaveBeenCalledWith({ where: { isDefault: true } });
    expect(mocks.findFirstUser).toHaveBeenCalledWith({
      where: { id: 15, roleId: 4 },
      include: { role: { select: { id: true, code: true, name: true, isDefault: true } } },
    });
    expect(mocks.findManyEnrollments).toHaveBeenCalledWith({
      where: { memberId: 15 },
      include: { gymClass: { select: { id: true, name: true, description: true } } },
      orderBy: { enrolledAt: 'desc' },
    });
    expect(result.id).toBe(15);
    expect(result.fullName).toBe('Nguyễn Văn An');
    expect(result).not.toHaveProperty('passwordHash');
    expect(result.courseEnrollments).toHaveLength(1);
    expect(result.courseEnrollments[0].gymClass.name).toBe('Lớp Yoga Cơ Bản');
  });

  it('báo lỗi 404 khi không tìm thấy hội viên', async () => {
    mocks.findFirstRole.mockResolvedValue({ id: 4, code: 'MEMBER', isDefault: true });
    mocks.findFirstUser.mockResolvedValue(null);

    await expect(getById(999)).rejects.toThrow('Không tìm thấy hội viên');
  });
});

describe('memberService.update (Task S1-06)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('updates a member profile, verifies staff-confirmed email, and audits the change', async () => {
    const actor = { id: 8 };
    const oldMember = {
      id: 15,
      fullName: 'Nguyễn Văn An',
      email: 'old@example.com',
      phone: '0912345678',
      passwordHash: 'secret',
      role: { id: 4, code: 'MEMBER', name: 'Hội viên', isDefault: true },
    };
    const updatedMember = {
      ...oldMember,
      fullName: 'Nguyễn Văn Bình',
      email: 'new@example.com',
      emailVerifiedAt: new Date('2026-12-03T00:00:00.000Z'),
    };
    mocks.findFirstRole.mockResolvedValue({ id: 4, isDefault: true });
    mocks.findFirstUser.mockResolvedValue(oldMember);
    mocks.findManyEnrollments.mockResolvedValue([]);
    mocks.ensureUniqueContacts.mockResolvedValue();
    mocks.updateUser.mockResolvedValue(updatedMember);

    const result = await update(
      15,
      { fullName: 'Nguyễn Văn Bình', email: 'new@example.com' },
      actor,
    );

    expect(mocks.ensureUniqueContacts).toHaveBeenCalledWith(
      { fullName: 'Nguyễn Văn Bình', email: 'new@example.com' },
      15,
    );
    expect(mocks.updateUser).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 15 },
        data: expect.objectContaining({
          fullName: 'Nguyễn Văn Bình',
          email: 'new@example.com',
          emailVerifiedAt: expect.any(Date),
        }),
      }),
    );
    expect(result).not.toHaveProperty('passwordHash');
    expect(result.emailVerifiedAt).toEqual(updatedMember.emailVerifiedAt);
    expect(mocks.recordAudit).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: actor.id,
        entity: 'User',
        entityId: 15,
        meta: expect.objectContaining({
          oldValue: expect.any(Object),
          newValue: expect.any(Object),
        }),
      }),
    );
  });

  it('does not update an account that is not a member', async () => {
    mocks.findFirstRole.mockResolvedValue({ id: 4, isDefault: true });
    mocks.findFirstUser.mockResolvedValue(null);

    await expect(update(999, { fullName: 'Nguyễn Văn Bình' }, { id: 8 })).rejects.toThrow(
      'Không tìm thấy hội viên',
    );

    expect(mocks.updateUser).not.toHaveBeenCalled();
    expect(mocks.recordAudit).not.toHaveBeenCalled();
  });
});
