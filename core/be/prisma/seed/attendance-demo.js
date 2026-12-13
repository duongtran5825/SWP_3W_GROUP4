import { PERMISSIONS as P, SETTING_KEYS as K } from '@scms/shared';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from '../../src/config/env.js';
import { prisma, Enums } from '../../src/config/db.js';
import { logger } from '../../src/config/logger.js';
import { TIME } from '../../src/constants/index.js';
import { nextDay, vietnamDate, vietnamDay } from '../../src/common/utils/vietnam-date.js';
import { unlock } from '../../src/modules/attendance/attendance.service.js';
import { runCourseCompletion } from '../../src/modules/course-summary/course-completion.job.js';
import { getValue } from '../../src/modules/setting/setting.service.js';
import { createFinalSessionClass } from './attendance-demo-final-class.js';
import { findExistingCatalog } from './attendance-demo.catalog.js';

const SESSION_DAYS_AGO = [21, 14, 7, 0];
const CLASS_SLOTS = [
  { key: 'A', startHour: 9, memberOffset: 0 },
  { key: 'B', startHour: 11, memberOffset: 4 },
];
const FINAL_CLASS_NAME = (date) => `Demo tổng kết ${date} · Ca chiều`;
const sessionTime = (date, hour) =>
  new Date(`${date}T${String(hour).padStart(2, '0')}:00:00+07:00`);

const createDemoClass = async (db, { slot, catalog, manager, today, className }) => {
  const members = [
    ...catalog.members.slice(slot.memberOffset),
    ...catalog.members.slice(0, slot.memberOffset),
  ];
  const sessions = SESSION_DAYS_AGO.map((daysAgo) => {
    const date = vietnamDate(new Date(today.getTime() - daysAgo * TIME.MS_PER_DAY));
    const startAt = sessionTime(date, slot.startHour);
    return {
      startAt,
      endAt: new Date(startAt.getTime() + TIME.MS_PER_HOUR),
      roomId: catalog.room.id,
      coachId: catalog.coach.id,
      roomName: catalog.room.name,
      coachName: catalog.coach.fullName,
      status: Enums.SessionStatus.COMPLETED,
      description: 'Buổi học minh họa phục vụ demo điểm danh và tổng kết.',
    };
  });
  const firstSession = sessions[0];
  const lastSession = sessions.at(-1);
  const gymClass = await db.gymClass.create({
    data: {
      name: className,
      description: 'Lớp demo dùng hội viên, HLV, phòng và bộ môn đã có trong hệ thống.',
      subjectId: catalog.subject.id,
      roomId: catalog.room.id,
      coachId: catalog.coach.id,
      capacity: Math.max(catalog.members.length, 8),
      price: 0,
      startsOn: vietnamDay(firstSession.startAt),
      endsOn: vietnamDay(lastSession.endAt),
      weeklySchedule: [
        {
          dayOfWeek: new Date(vietnamDate(firstSession.startAt)).getUTCDay(),
          startTime: `${String(slot.startHour).padStart(2, '0')}:00`,
          endTime: `${String(slot.startHour + 1).padStart(2, '0')}:00`,
        },
      ],
      registrationStartAt: new Date(firstSession.startAt.getTime() - 28 * TIME.MS_PER_DAY),
      registrationEndAt: new Date(firstSession.startAt.getTime() - TIME.MS_PER_HOUR),
      status: Enums.ClassStatus.OPEN,
      sessions: { create: sessions },
      enrollments: {
        create: members.slice(0, 4).map((member) => ({
          memberId: member.id,
          enrolledBy: manager.id,
          enrolledAt: new Date(firstSession.startAt.getTime() - 14 * TIME.MS_PER_DAY),
          status: Enums.EnrollmentStatus.BOOKED,
        })),
      },
    },
    include: {
      sessions: { orderBy: { startAt: 'asc' } },
      _count: { select: { enrollments: true } },
    },
  });
  return gymClass;
};

const prepareFinalSession = async ({
  finalClass,
  finalClassName,
  catalog,
  manager,
  today,
  context,
  attendanceUntil,
}) => {
  const gymClass =
    finalClass ??
    (await prisma.$transaction((db) =>
      createFinalSessionClass(db, { catalog, manager, today, className: finalClassName }),
    ));
  const finalSession = await prisma.classSession.findFirstOrThrow({
    where: { classId: gymClass.id },
    orderBy: { startAt: 'desc' },
  });
  const attendance =
    attendanceUntil > finalSession.endAt
      ? await unlock(finalSession.id, `Chuẩn bị demo buổi cuối ${finalClassName}`, context)
      : finalSession;
  return {
    id: gymClass.id,
    name: gymClass.name,
    attendanceSessionId: finalSession.id,
    finalSessionAt: finalSession.startAt,
    finalSessionEndsAt: finalSession.endAt,
    attendanceUnlockedUntil: attendance.attendanceUnlockedUntil,
  };
};

/** Add demo classes for attendance and summary rehearsal without creating users. */
export const seedAttendanceDemo = async (now = new Date()) => {
  if (env.NODE_ENV === 'production')
    throw new Error('Bộ dữ liệu demo điểm danh chỉ dành cho môi trường demo/test');
  if (!env.SEED_ADMIN_EMAIL)
    throw new Error('Cần cấu hình SEED_ADMIN_EMAIL để mở điểm danh cho buổi demo');

  const today = vietnamDay(now);
  const tag = vietnamDate(now);
  const manager = await prisma.user.findUniqueOrThrow({
    where: { email: env.SEED_ADMIN_EMAIL },
    include: { role: { include: { permissions: { include: { permission: true } } } } },
  });
  const permissions = new Set(manager.role.permissions.map((row) => row.permission.code));
  if (!permissions.has(P.ATTENDANCE_MANAGE))
    throw new Error('Tài khoản SEED_ADMIN_EMAIL thiếu quyền mở điểm danh');

  const hours = await getValue(K.ATTENDANCE_EDIT_HOURS);
  const attendanceUntil = new Date(now.getTime() + hours * TIME.MS_PER_HOUR);
  const finalClassName = FINAL_CLASS_NAME(vietnamDate(nextDay(today)));
  const finalClass = await prisma.gymClass.findFirst({ where: { name: finalClassName } });
  const catalog = await findExistingCatalog(today, finalClass?.id);
  const context = { user: manager, permissions };
  const classes = [];
  for (const slot of CLASS_SLOTS) {
    const className = `Demo điểm danh ${tag} · Lớp ${slot.key}`;
    const lastEnd = new Date(sessionTime(tag, slot.startHour).getTime() + TIME.MS_PER_HOUR);
    const completedDay = lastEnd > now ? new Date(today.getTime() - TIME.MS_PER_DAY) : today;
    const existing = await prisma.gymClass.findFirst({ where: { name: className } });
    const gymClass =
      existing ??
      (await prisma.$transaction((db) =>
        createDemoClass(db, {
          slot,
          catalog,
          manager,
          today: completedDay,
          className,
        }),
      ));
    await runCourseCompletion(now, gymClass.id);
    const savedClass = await prisma.gymClass.findUniqueOrThrow({
      where: { id: gymClass.id },
      include: { _count: { select: { enrollments: true } } },
    });
    const session = await prisma.classSession.findFirstOrThrow({
      where: { classId: gymClass.id },
      orderBy: { startAt: 'desc' },
    });
    await unlock(session.id, `Chuẩn bị demo điểm danh ngày ${tag}`, context);
    classes.push({
      name: savedClass.name,
      id: savedClass.id,
      enrolled: savedClass._count.enrollments,
      attendanceSessionId: session.id,
    });
  }
  classes.push(
    await prepareFinalSession({
      finalClass,
      finalClassName,
      catalog,
      manager,
      today,
      context,
      attendanceUntil,
    }),
  );
  return { localDate: tag, attendanceUnlockedUntil: attendanceUntil, classes };
};

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  seedAttendanceDemo()
    .then((result) => logger.info(result, 'Seed demo điểm danh và tổng kết hoàn tất'))
    .catch((error) => {
      logger.error({ error: error.message }, 'Seed demo điểm danh và tổng kết lỗi');
      process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
}
