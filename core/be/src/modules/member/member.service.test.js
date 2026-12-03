import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  findFirstRole: vi.fn(),
  findFirstUser: vi.fn(),
  findManyEnrollments: vi.fn(),
}));

vi.mock('../../config/db.js', () => ({
  Enums: {
    EnrollmentStatus: { BOOKED: 'BOOKED' },
    WaitlistStatus: { WAITING: 'WAITING', OFFERED: 'OFFERED' },
    ClassStatus: { OPEN: 'OPEN', CLOSED: 'CLOSED' },
    UserStatus: { ACTIVE: 'ACTIVE' },
  },
  prisma: {
    role: { findFirst: mocks.findFirstRole },
    user: { findFirst: mocks.findFirstUser },
    classEnrollment: { findMany: mocks.findManyEnrollments },
  },
}));

const { getById } = await import('./member.service.js');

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
