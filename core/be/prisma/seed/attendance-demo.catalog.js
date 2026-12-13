import { Enums, prisma } from '../../src/config/db.js';
import { getFinalSessionWindow } from './attendance-demo-final-class.js';

const demoEmails = [{ email: { endsWith: '@scms.local' } }, { email: { endsWith: '@scms.test' } }];

/** Ch?n h?i vi?n, HLV v? ph?ng demo t??ng th?ch, c?n tr?ng v?o bu?i cu?i. */
export const findExistingCatalog = async (today, finalClassId) => {
  const memberRole = await prisma.role.findFirstOrThrow({ where: { isDefault: true } });
  const members = await prisma.user.findMany({
    where: { roleId: memberRole.id, status: Enums.UserStatus.ACTIVE, OR: demoEmails },
    orderBy: { id: 'asc' },
    take: 8,
  });
  if (members.length < 3)
    throw new Error('Cần ít nhất 3 hội viên demo đang hoạt động để tạo bộ demo điểm danh');

  const { startAt, endAt } = getFinalSessionWindow(today);
  const overlaps = await prisma.classSession.findMany({
    where: {
      ...(finalClassId && { classId: { not: finalClassId } }),
      status: { not: Enums.SessionStatus.CANCELLED },
      startAt: { lt: endAt },
      endAt: { gt: startAt },
    },
    select: { coachId: true, roomId: true },
  });
  const busyCoaches = [...new Set(overlaps.map(({ coachId }) => coachId))];
  const busyRooms = [...new Set(overlaps.map(({ roomId }) => roomId))];
  const assignments = await prisma.coachSubject.findMany({
    where: {
      coachId: { notIn: busyCoaches },
      coach: { status: Enums.UserStatus.ACTIVE, OR: demoEmails },
      subject: { isActive: true },
    },
    include: { coach: true, subject: true },
    orderBy: [{ coachId: 'asc' }, { subjectId: 'asc' }],
  });
  for (const assignment of assignments) {
    const room = await prisma.room.findFirst({
      where: {
        id: { notIn: busyRooms },
        isActive: true,
        roomType: { isActive: true, subjects: { some: { subjectId: assignment.subjectId } } },
      },
      orderBy: { id: 'asc' },
    });
    if (room) return { coach: assignment.coach, subject: assignment.subject, room, members };
  }
  throw new Error('Không tìm thấy HLV, bộ môn và phòng đang hoạt động tương thích');
};
