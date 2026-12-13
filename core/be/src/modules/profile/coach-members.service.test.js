import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Enums, prisma } from '../../config/db.js';
import { canViewEnrollment } from './coach-member-scope.service.js';
import { assignedMemberDetail, listAssignedMembers } from './coach-members.service.js';

vi.mock('../../config/db.js', async (importOriginal) => ({
  ...(await importOriginal()),
  prisma: {
    $transaction: vi.fn(),
    classEnrollment: { findMany: vi.fn() },
    memberProfile: { findUnique: vi.fn() },
    attendance: { findMany: vi.fn() },
    courseSummaryItem: { findMany: vi.fn() },
  },
}));
vi.mock('../setting/setting.service.js', () => ({ getValue: vi.fn().mockResolvedValue(30) }));

const coach = { id: 4 };
const member = { id: 16, fullName: 'Hội viên A', email: null, phone: null };
const date = (value) => new Date(value);
const scope = { coachId: coach.id, now: date('2026-12-12'), cutoff: date('2026-11-12') };
const session = (id, startAt, coachId = coach.id) => ({
  id,
  coachId,
  status: Enums.SessionStatus.COMPLETED,
  startAt: date(startAt),
  endAt: date(startAt),
});
const enrollment = ({
  status = Enums.EnrollmentStatus.BOOKED,
  classStatus = Enums.ClassStatus.COMPLETED,
  sessions = [session(1, '2026-12-10')],
  enrolledAt = '2026-12-01',
  cancelledAt = null,
} = {}) => ({
  classId: 11,
  memberId: member.id,
  member,
  status,
  enrolledAt: date(enrolledAt),
  cancelledAt,
  gymClass: { coachId: coach.id, name: 'Yoga', status: classStatus, sessions },
});

beforeEach(() => {
  vi.clearAllMocks();
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(scope.now);
  prisma.$transaction.mockImplementation((work) => work(prisma));
});

afterEach(() => vi.useRealTimers());

describe('S3-06: phạm vi hồ sơ học viên', () => {
  it.each([
    ['chờ thanh toán', enrollment({ status: Enums.EnrollmentStatus.PENDING_PAYMENT })],
    ['hủy thiếu mốc thời gian', enrollment({ status: Enums.EnrollmentStatus.CANCELLED })],
    [
      'đã hủy trước buổi học',
      enrollment({ status: Enums.EnrollmentStatus.CANCELLED, cancelledAt: date('2026-12-10') }),
    ],
    ['được chuyển cho HLV khác', enrollment({ sessions: [session(1, '2026-12-10', 55)] })],
    ['lớp đã hủy', enrollment({ classStatus: Enums.ClassStatus.CANCELLED })],
    [
      'khóa đã hết thời hạn xem',
      enrollment({ enrolledAt: '2026-10-20', sessions: [session(1, '2026-11-11')] }),
    ],
  ])('từ chối đăng ký %s', (_label, row) => {
    expect(canViewEnrollment(row, scope)).toBe(false);
  });

  it('giữ quyền trong thời hạn cho buổi thực dạy trước khi học viên hủy đăng ký', () => {
    const row = enrollment({
      status: Enums.EnrollmentStatus.CANCELLED,
      cancelledAt: date('2026-12-11'),
    });
    expect(canViewEnrollment(row, scope)).toBe(true);
  });

  it('loại đăng ký chưa thanh toán khỏi danh sách và từ chối chi tiết trước khi đọc hồ sơ', async () => {
    prisma.classEnrollment.findMany.mockResolvedValue([
      enrollment({ status: Enums.EnrollmentStatus.PENDING_PAYMENT }),
    ]);
    const result = await listAssignedMembers({ page: 1, pageSize: 10 }, coach);
    expect(result.items).toEqual([]);
    await expect(assignedMemberDetail(member.id, coach)).rejects.toMatchObject({ statusCode: 403 });
    expect(prisma.memberProfile.findUnique).not.toHaveBeenCalled();
    expect(prisma.attendance.findMany).not.toHaveBeenCalled();
  });

  it('chỉ đọc điểm danh buổi thực dạy trong thời gian đăng ký và hồ sơ đã đồng ý chia sẻ', async () => {
    const row = enrollment({
      enrolledAt: '2026-12-07',
      sessions: [
        session(1, '2026-12-05'),
        session(2, '2026-12-08'),
        session(3, '2026-12-09', 55),
        session(4, '2026-12-10'),
      ],
      status: Enums.EnrollmentStatus.CANCELLED,
      cancelledAt: date('2026-12-10'),
    });
    prisma.classEnrollment.findMany.mockResolvedValue([row]);
    prisma.memberProfile.findUnique.mockResolvedValue({
      shareWithCoach: true,
      goals: 'Cải thiện sức bền',
      creditBalance: 500,
    });
    prisma.attendance.findMany.mockResolvedValue([
      { sessionId: 2, status: Enums.AttendanceStatus.PRESENT },
    ]);
    prisma.courseSummaryItem.findMany.mockResolvedValue([]);

    const result = await assignedMemberDetail(member.id, coach);

    expect(prisma.$transaction).toHaveBeenCalledWith(expect.any(Function), {
      isolationLevel: Enums.TransactionIsolationLevel.RepeatableRead,
    });
    expect(prisma.attendance.findMany).toHaveBeenCalledExactlyOnceWith({
      where: { memberId: member.id, sessionId: { in: [2] } },
      select: { sessionId: true, status: true },
    });
    expect(prisma.memberProfile.findUnique).toHaveBeenCalledWith({
      where: { userId: member.id, shareWithCoach: true },
    });
    expect(result.classes[0].attendance).toMatchObject({ total: 1, present: 1, percent: 100 });
    expect(result.trainingProfile.goals).toBe('Cải thiện sức bền');
    expect(result.trainingProfile).not.toHaveProperty('creditBalance');
  });
});
