import { prisma, Enums } from '../../config/db.js';
import { ApiError } from '../../common/errors/api-error.js';
import { PERMISSIONS } from '@scms/shared';

const ACTIVE_ENROLLMENT = Enums.EnrollmentStatus.BOOKED;

/**
 *
 */
export const getSchedule = async (coachId, permissions) => {
  const sessions = await prisma.classSession.findMany({
    where: { coachId, gymClass: { status: { not: Enums.ClassStatus.CANCELLED } } },
    include: {
      gymClass: {
        select: {
          id: true,
          name: true,
          subject: { select: { name: true } },
          ...(permissions.has(PERMISSIONS.CLASS_VIEW_ROSTER) && {
            enrollments: { where: { status: ACTIVE_ENROLLMENT }, select: { id: true } },
          }),
        },
      },
      room: { select: { name: true } },
    },
    orderBy: { startAt: 'asc' },
  });

  return sessions.map(({ gymClass, room, ...session }) => ({
    ...session,
    class: gymClass,
    roomName: room?.name ?? session.roomName,
    ...(permissions.has(PERMISSIONS.CLASS_VIEW_ROSTER) && { memberCount: gymClass.enrollments.length }),
  }));
};

/**
 *
 */
export const getRoster = async (coachId, classId) => {
  const gymClass = await prisma.gymClass.findFirst({
    where: { id: classId, coachId },
    select: {
      id: true,
      name: true,
      subject: { select: { name: true } },
      enrollments: {
        where: { status: ACTIVE_ENROLLMENT },
        select: {
          id: true,
          enrolledAt: true,
          member: { select: { id: true, fullName: true, email: true, phone: true } },
        },
        orderBy: { enrolledAt: 'asc' },
      },
    },
  });

  if (!gymClass) throw ApiError.notFound('Không tìm thấy lớp do bạn phụ trách');
  return {
    id: gymClass.id,
    name: gymClass.name,
    subject: gymClass.subject.name,
    members: gymClass.enrollments.map(({ member, enrolledAt }) => ({ ...member, enrolledAt })),
  };
};
