import { PERMISSIONS as P } from '@scms/shared';
import { Enums, prisma } from '../../src/config/db.js';
import { logger } from '../../src/config/logger.js';
import { TIME } from '../../src/constants/index.js';

const teachingRole = {
  permissions: { some: { permission: { code: P.SCHEDULE_VIEW_TEACHING } } },
};

/** Giữ phân công cũ cho lịch sử lớp và bổ sung bộ môn chuẩn trước khi ẩn bản demo. */
export async function cleanDuplicateDemoSubjects() {
  return prisma.$transaction(async (db) => {
    const prefixes = ['DEMO · ', 'S4 Demo · ', 'HD · '];
    const demoSubjects = { OR: prefixes.map((prefix) => ({ name: { startsWith: prefix } })) };
    // Đọc cả bản đã bị tắt ở các lần seed trước để khôi phục danh bạ HLV.
    const aliases = await db.subject.findMany({
      where: demoSubjects,
      select: {
        id: true,
        name: true,
        coaches: { where: { coach: { role: teachingRole } }, select: { coachId: true } },
      },
    });
    const active = await db.subject.findMany({
      where: { isActive: true, NOT: demoSubjects },
      select: { id: true, name: true },
    });
    const byName = new Map(active.map(({ id, name }) => [name, id]));
    const duplicates = [];
    const assignments = [];
    for (const alias of aliases) {
      const prefix = prefixes.find((value) => alias.name.startsWith(value));
      if (!prefix) continue;
      const subjectId = byName.get(alias.name.slice(prefix.length));
      if (!subjectId) continue;
      duplicates.push(alias.id);
      for (const { coachId } of alias.coaches) assignments.push({ coachId, subjectId });
    }
    if (assignments.length) {
      await db.coachSubject.createMany({ data: assignments, skipDuplicates: true });
    }
    if (duplicates.length) {
      await db.subject.updateMany({
        where: { id: { in: duplicates }, isActive: true },
        data: { isActive: false },
      });
    }
  });
}

/** Create open demo classes when none with the same name exist. */
export async function seedDemoOpenClasses() {
  const demoClassesToCreate = [
    {
      name: 'Yoga thư giãn buổi tối · đang nhận đăng ký',
      subjectName: 'Yoga',
      coachEmail: 'coach.yoga@scms.local',
      roomName: 'Studio Yoga',
    },
    {
      name: 'Boxing kỹ thuật cơ bản · đang nhận đăng ký',
      subjectName: 'Boxing',
      coachEmail: 'coach.abcd@scms.local',
      roomName: 'Sàn Boxing',
    },
    {
      name: 'Cầu lông phong trào · đang nhận đăng ký',
      subjectName: 'Cầu lông',
      coachEmail: 'coach.zxcv@scms.local',
      roomName: 'Sân Cầu Lông',
    },
    {
      name: 'HIIT Đốt mỡ & Cardio · đang nhận đăng ký',
      subjectName: 'Fitness',
      coachEmail: 'coach.gym@scms.local',
      roomName: 'Phòng Gym',
    },
    {
      name: 'Gym & Thể hình chuyên sâu · đang nhận đăng ký',
      subjectName: 'Gym',
      coachEmail: 'coach.gym@scms.local',
      roomName: 'Phòng Gym',
    },
  ];
  const now = new Date();
  const nextMonth = new Date(now.getTime() + 30 * TIME.MS_PER_DAY);
  for (const item of demoClassesToCreate) {
    const existing = await prisma.gymClass.findFirst({ where: { name: item.name } });
    if (existing) {
      if (existing.status !== Enums.ClassStatus.OPEN) {
        await prisma.gymClass.update({
          where: { id: existing.id },
          data: { status: Enums.ClassStatus.OPEN },
        });
      }
      continue;
    }
    const coach = await prisma.user.findFirst({
      where: { email: item.coachEmail, status: Enums.UserStatus.ACTIVE, role: teachingRole },
      select: { id: true },
    });
    if (!coach) continue;
    const roomType = await prisma.roomType.upsert({
      where: { name: 'Đa năng' },
      update: {},
      create: { name: 'Đa năng' },
    });
    const subject = await prisma.subject.upsert({
      where: { name: item.subjectName },
      update: { isActive: true },
      create: { name: item.subjectName, description: 'Bộ môn thể thao', isActive: true },
    });
    await prisma.roomTypeSubject.upsert({
      where: { roomTypeId_subjectId: { roomTypeId: roomType.id, subjectId: subject.id } },
      update: {},
      create: { roomTypeId: roomType.id, subjectId: subject.id },
    });
    const room = await prisma.room.upsert({
      where: { name: item.roomName },
      update: { isActive: true, roomTypeId: roomType.id },
      create: {
        name: item.roomName,
        capacity: 20,
        description: 'Phòng tập thể thao',
        roomTypeId: roomType.id,
        isActive: true,
      },
    });
    await prisma.coachSubject.upsert({
      where: { coachId_subjectId: { coachId: coach.id, subjectId: subject.id } },
      update: {},
      create: { coachId: coach.id, subjectId: subject.id },
    });
    await prisma.gymClass.create({
      data: {
        name: item.name,
        description: `Lớp ${item.name} hướng dẫn bởi HLV chuyên nghiệp`,
        subjectId: subject.id,
        roomId: room.id,
        coachId: coach.id,
        capacity: 15,
        startsOn: now,
        endsOn: nextMonth,
        status: Enums.ClassStatus.OPEN,
        price: 900000,
        registrationStartAt: now,
        registrationEndAt: nextMonth,
        weeklySchedule: [
          { dayOfWeek: 1, startTime: '18:00', endTime: '19:00' },
          { dayOfWeek: 3, startTime: '18:00', endTime: '19:00' },
          { dayOfWeek: 5, startTime: '18:00', endTime: '19:00' },
        ],
      },
    });
  }
  await cleanDuplicateDemoSubjects();
  logger.info('Seed các lớp open mở rộng xong');
}
