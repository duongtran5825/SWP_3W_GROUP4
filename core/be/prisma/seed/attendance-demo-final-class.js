import { Enums } from '../../src/config/db.js';
import { TIME } from '../../src/constants/index.js';
import { vietnamDate, vietnamDay } from '../../src/common/utils/vietnam-date.js';

const FINAL_CLASS_HOUR = 14;
const FINAL_CLASS_DURATION = 3;
const sessionTime = (date, hour) =>
  new Date(`${date}T${String(hour).padStart(2, '0')}:00:00+07:00`);

/** Khung giờ buổi cuối vào ngày kế tiếp theo lịch Việt Nam. */
export const getFinalSessionWindow = (today) => {
  const tomorrow = new Date(today.getTime() + TIME.MS_PER_DAY);
  const startAt = sessionTime(vietnamDate(tomorrow), FINAL_CLASS_HOUR);
  return { startAt, endAt: new Date(startAt.getTime() + FINAL_CLASS_DURATION * TIME.MS_PER_HOUR) };
};

/** Create a class whose final session is tomorrow, with attendance for three earlier lessons. */
export const createFinalSessionClass = async (db, { catalog, manager, today, className }) => {
  const window = getFinalSessionWindow(today);
  const sessions = [-21, -14, -7, 0].map((daysBeforeFinal) => {
    const offset = daysBeforeFinal * TIME.MS_PER_DAY;
    return {
      startAt: new Date(window.startAt.getTime() + offset),
      endAt: new Date(window.endAt.getTime() + offset),
      roomId: catalog.room.id,
      coachId: catalog.coach.id,
      roomName: catalog.room.name,
      coachName: catalog.coach.fullName,
      status: daysBeforeFinal === 0 ? Enums.SessionStatus.SCHEDULED : Enums.SessionStatus.COMPLETED,
      description:
        daysBeforeFinal === 0
          ? 'Buổi cuối lớp demo, lịch 14:00–17:00.'
          : 'Buổi học trước của lớp demo tổng kết.',
    };
  });
  const firstSession = sessions[0];
  const finalSession = sessions.at(-1);
  const gymClass = await db.gymClass.create({
    data: {
      name: className,
      description: 'Lớp demo ca chiều với ba buổi đã điểm danh và một buổi cuối đang chờ.',
      subjectId: catalog.subject.id,
      roomId: catalog.room.id,
      coachId: catalog.coach.id,
      capacity: Math.max(catalog.members.length, 8),
      price: 0,
      startsOn: vietnamDay(firstSession.startAt),
      endsOn: vietnamDay(finalSession.endAt),
      weeklySchedule: [
        {
          dayOfWeek: new Date(vietnamDate(finalSession.startAt)).getUTCDay(),
          startTime: '14:00',
          endTime: '17:00',
        },
      ],
      registrationStartAt: new Date(firstSession.startAt.getTime() - 28 * TIME.MS_PER_DAY),
      registrationEndAt: new Date(firstSession.startAt.getTime() - TIME.MS_PER_HOUR),
      status: Enums.ClassStatus.OPEN,
      sessions: { create: sessions },
      enrollments: {
        create: catalog.members.slice(0, 4).map((member) => ({
          memberId: member.id,
          enrolledBy: manager.id,
          enrolledAt: new Date(firstSession.startAt.getTime() - 14 * TIME.MS_PER_DAY),
          status: Enums.EnrollmentStatus.BOOKED,
        })),
      },
    },
    include: { sessions: { orderBy: { startAt: 'asc' } } },
  });
  const attendanceStatuses = [
    [
      Enums.AttendanceStatus.PRESENT,
      Enums.AttendanceStatus.PRESENT,
      Enums.AttendanceStatus.PRESENT,
    ],
    [Enums.AttendanceStatus.PRESENT, Enums.AttendanceStatus.PRESENT, Enums.AttendanceStatus.ABSENT],
    [Enums.AttendanceStatus.PRESENT, Enums.AttendanceStatus.ABSENT, Enums.AttendanceStatus.PRESENT],
    [Enums.AttendanceStatus.ABSENT, Enums.AttendanceStatus.PRESENT, Enums.AttendanceStatus.PRESENT],
  ];
  await db.attendance.createMany({
    data: catalog.members.slice(0, 4).flatMap((member, memberIndex) =>
      gymClass.sessions.slice(0, 3).map((session, sessionIndex) => ({
        sessionId: session.id,
        memberId: member.id,
        actorId: catalog.coach.id,
        status: attendanceStatuses[memberIndex][sessionIndex],
        createdAt: new Date(session.endAt.getTime() + TIME.MS_PER_MINUTE),
        updatedAt: new Date(session.endAt.getTime() + TIME.MS_PER_MINUTE),
      })),
    ),
  });
  return gymClass;
};
