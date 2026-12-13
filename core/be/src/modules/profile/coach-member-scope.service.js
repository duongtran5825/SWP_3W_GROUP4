import { SETTING_KEYS as K } from '@scms/shared';
import { Enums, prisma } from '../../config/db.js';
import { TIME } from '../../constants/index.js';
import { getValue } from '../setting/setting.service.js';

const booked = Enums.EnrollmentStatus.BOOKED;
const cancelled = Enums.EnrollmentStatus.CANCELLED;
const isHeldEnrollment = (row) =>
  row.status === booked || (row.status === cancelled && row.cancelledAt);
const isValidSession = (session) => session.status !== Enums.SessionStatus.CANCELLED;

/** Buổi HLV được phân công trong thời gian học viên có đăng ký chính thức. */
export const teachingSessionsForMember = (row, coachId) => {
  const item = row.gymClass;
  return item.sessions.filter(
    (session) =>
      isValidSession(session) &&
      (session.coachId ?? item.coachId) === coachId &&
      session.startAt >= row.enrolledAt &&
      (!row.cancelledAt || session.startAt < row.cancelledAt),
  );
};

/** Xét buổi thực dạy và ngày đăng ký/huỷ, không cấp quyền chỉ vì từng là HLV lớp. */
export const canViewEnrollment = (row, scope) => {
  const item = row.gymClass;
  if (item.status === Enums.ClassStatus.CANCELLED || !isHeldEnrollment(row)) return false;
  const taught = teachingSessionsForMember(row, scope.coachId);
  if (!taught.length) return false;
  const current = row.status === booked && taught.some((s) => s.endAt >= scope.now);
  const lastEnd = Math.max(...item.sessions.filter(isValidSession).map((s) => s.endAt.getTime()));
  const learned = taught.some((s) => s.endAt <= scope.now);
  return (
    current || (learned && lastEnd <= scope.now.getTime() && lastEnd >= scope.cutoff.getTime())
  );
};

/** Scope chung cho danh sách và chi tiết; không tải invoice/membership/số dư. */
export const assignedEnrollments = async (
  coachId,
  memberId,
  { db = prisma, now = new Date() } = {},
) => {
  const days = await getValue(K.COACH_MEMBER_VIEW_DAYS);
  const scope = { coachId, now, cutoff: new Date(now.getTime() - days * TIME.MS_PER_DAY) };
  const rows = await db.classEnrollment.findMany({
    where: {
      ...(memberId && { memberId }),
      OR: [{ status: booked }, { status: cancelled, cancelledAt: { not: null } }],
      gymClass: {
        status: { not: Enums.ClassStatus.CANCELLED },
        OR: [{ coachId }, { sessions: { some: { coachId } } }],
        sessions: {
          some: { status: { not: Enums.SessionStatus.CANCELLED }, endAt: { gte: scope.cutoff } },
        },
      },
    },
    select: {
      classId: true,
      memberId: true,
      status: true,
      enrolledAt: true,
      cancelledAt: true,
      gymClass: {
        select: {
          name: true,
          coachId: true,
          status: true,
          sessions: {
            select: { id: true, coachId: true, status: true, startAt: true, endAt: true },
          },
        },
      },
      member: { select: { id: true, fullName: true, email: true, phone: true } },
    },
  });
  return rows.filter((row) => canViewEnrollment(row, scope));
};
