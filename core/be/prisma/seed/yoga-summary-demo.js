import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from '../../src/config/env.js';
import { prisma, Enums } from '../../src/config/db.js';
import { logger } from '../../src/config/logger.js';
import { TIME } from '../../src/constants/index.js';
import { vietnamDate, vietnamDay } from '../../src/common/utils/vietnam-date.js';
import { runCourseCompletion } from '../../src/modules/course-summary/course-completion.job.js';

const MEMBER_EMAIL = 'member1@scms.local';
const COACH_EMAIL = 'coach.yoga@scms.local';
const FINAL_SESSION_START_HOUR = 18;

const sessionTime = (date, hour) =>
  new Date(`${date}T${String(hour).padStart(2, '0')}:00:00+07:00`);

const loadDemoCatalog = async () => {
  const member = await prisma.user.findUniqueOrThrow({
    where: { email: MEMBER_EMAIL },
    include: { role: true },
  });
  if (member.status !== Enums.UserStatus.ACTIVE || !member.role.isDefault)
    throw new Error('Tài khoản hội viên Yoga demo không hoạt động hoặc sai vai trò');
  const coach = await prisma.user.findUniqueOrThrow({
    where: { email: COACH_EMAIL },
    include: { role: true },
  });
  if (coach.status !== Enums.UserStatus.ACTIVE || coach.role.code !== 'COACH')
    throw new Error('Tài khoản HLV Yoga demo không hoạt động hoặc sai vai trò');
  const assignment = await prisma.coachSubject.findFirst({
    where: {
      coachId: coach.id,
      subject: { name: { in: ['Yoga', 'DEMO · Yoga'] }, isActive: true },
    },
    include: { subject: true },
    orderBy: { subjectId: 'asc' },
  });
  if (!assignment) throw new Error('HLV demo chưa được phân công bộ môn Yoga');
  const { subject } = assignment;
  const room = await prisma.room.findFirstOrThrow({
    where: {
      isActive: true,
      roomType: { isActive: true, subjects: { some: { subjectId: subject.id } } },
    },
    orderBy: { id: 'asc' },
  });
  if (!env.SEED_ADMIN_EMAIL)
    throw new Error('Cần cấu hình SEED_ADMIN_EMAIL để tạo đăng ký lớp demo');
  const manager = await prisma.user.findUniqueOrThrow({
    where: { email: env.SEED_ADMIN_EMAIL },
  });
  return { member, coach, subject, room, manager };
};

const createCompletedYogaClass = async (now, name, catalog) => {
  const { member, coach, subject, room, manager } = catalog;
  const today = vietnamDay(now);
  const todayEnd =
    sessionTime(vietnamDate(now), FINAL_SESSION_START_HOUR).getTime() + TIME.MS_PER_HOUR;
  const finalDay = todayEnd > now.getTime() ? new Date(today.getTime() - TIME.MS_PER_DAY) : today;
  const sessions = [21, 14, 7, 0].map((daysAgo) => {
    const date = vietnamDate(new Date(finalDay.getTime() - daysAgo * TIME.MS_PER_DAY));
    const startAt = sessionTime(date, FINAL_SESSION_START_HOUR);
    return {
      startAt,
      endAt: new Date(startAt.getTime() + TIME.MS_PER_HOUR),
      status: Enums.SessionStatus.COMPLETED,
      coachId: coach.id,
      roomId: room.id,
      coachName: coach.fullName,
      roomName: room.name,
      description: 'Buổi học Yoga demo, đã hoàn thành.',
    };
  });
  const firstSession = sessions[0];
  const lastSession = sessions.at(-1);
  return prisma.$transaction(async (db) => {
    const gymClass = await db.gymClass.create({
      data: {
        name,
        description: `Lớp Yoga demo để kiểm thử tổng kết cuối khóa cho ${member.fullName}.`,
        subjectId: subject.id,
        roomId: room.id,
        coachId: coach.id,
        capacity: 1,
        price: 0,
        startsOn: vietnamDay(firstSession.startAt),
        endsOn: vietnamDay(lastSession.endAt),
        weeklySchedule: [
          {
            dayOfWeek: new Date(vietnamDate(lastSession.startAt)).getUTCDay(),
            startTime: '18:00',
            endTime: '19:00',
          },
        ],
        registrationStartAt: new Date(firstSession.startAt.getTime() - 28 * TIME.MS_PER_DAY),
        registrationEndAt: new Date(firstSession.startAt.getTime() - TIME.MS_PER_HOUR),
        status: Enums.ClassStatus.OPEN,
        sessions: { create: sessions },
        enrollments: {
          create: {
            memberId: member.id,
            enrolledBy: manager.id,
            enrolledAt: new Date(firstSession.startAt.getTime() - 14 * TIME.MS_PER_DAY),
            status: Enums.EnrollmentStatus.BOOKED,
          },
        },
      },
      include: { sessions: { orderBy: { startAt: 'asc' } } },
    });
    await db.attendance.createMany({
      data: gymClass.sessions.map((session) => ({
        sessionId: session.id,
        memberId: member.id,
        actorId: coach.id,
        status: Enums.AttendanceStatus.PRESENT,
        createdAt: session.endAt,
        updatedAt: session.endAt,
      })),
    });
    return gymClass;
  });
};

/** Create one completed Yoga class using only the existing requested accounts. */
export const seedYogaSummaryDemo = async (now = new Date()) => {
  if (env.NODE_ENV === 'production')
    throw new Error('Dữ liệu demo tổng kết Yoga chỉ dành cho môi trường demo/test');
  const catalog = await loadDemoCatalog();
  const localDate = vietnamDate(now);
  const name = `Demo tổng kết Yoga · ${localDate} · ${catalog.member.fullName}`;
  const gymClass =
    (await prisma.gymClass.findFirst({ where: { name } })) ??
    (await createCompletedYogaClass(now, name, catalog));
  await runCourseCompletion(now, gymClass.id);
  const result = await prisma.gymClass.findUniqueOrThrow({
    where: { id: gymClass.id },
    include: {
      sessions: {
        orderBy: { startAt: 'asc' },
        include: { _count: { select: { attendance: true } } },
      },
      enrollments: { select: { memberId: true, member: { select: { fullName: true } } } },
      courseSummary: { include: { items: true } },
    },
  });
  return {
    id: result.id,
    name: result.name,
    status: result.status,
    coach: catalog.coach.fullName,
    learners: result.enrollments.map((enrollment) => enrollment.member.fullName),
    sessions: result.sessions.map((session) => ({
      startAt: session.startAt,
      endAt: session.endAt,
      status: session.status,
      attendanceCount: session._count.attendance,
    })),
    summaryStatus: result.courseSummary?.status ?? null,
    summaryItems: result.courseSummary?.items.length ?? 0,
  };
};

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  seedYogaSummaryDemo()
    .then((result) => logger.info(result, 'Seed lớp Yoga demo tổng kết hoàn tất'))
    .catch((error) => {
      logger.error({ error: error.message }, 'Seed lớp Yoga demo tổng kết lỗi');
      process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
}
