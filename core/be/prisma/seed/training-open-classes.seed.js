import { PERMISSIONS as P } from '@scms/shared';
import { Enums, prisma } from '../../src/config/db.js';
import { logger } from '../../src/config/logger.js';
import { TIME } from '../../src/constants/index.js';

export async function cleanDuplicateDemoSubjects() {
  await prisma.subject.updateMany({
    where: {
      OR: [
        { name: { startsWith: 'DEMO ·' } },
        { name: { startsWith: 'S4 Demo ·' } },
        { name: { startsWith: 'HD ·' } },
        { name: { contains: 'Demo' } },
        { name: { contains: 'DEMO' } },
      ],
      name: { notIn: ['Yoga', 'Boxing', 'Cầu lông', 'Fitness', 'Gym'] },
    },
    data: { isActive: false },
  });
  logger.info('Dọn dẹp các bộ môn demo bị trùng xong');
}

/** Create open demo classes when none with the same name exist. */
export async function seedDemoOpenClasses() {
  await cleanDuplicateDemoSubjects();

  const coach = await prisma.user.findFirst({
    where: {
      status: Enums.UserStatus.ACTIVE,
      role: { permissions: { some: { permission: { code: P.SCHEDULE_VIEW_TEACHING } } } },
    },
    select: { id: true },
  });
  if (!coach) return;
  const demoClassesToCreate = [
    {
      name: 'Yoga thư giãn buổi tối · đang nhận đăng ký',
      subjectName: 'Yoga',
      roomName: 'Studio Yoga',
    },
    {
      name: 'Boxing kỹ thuật cơ bản · đang nhận đăng ký',
      subjectName: 'Boxing',
      roomName: 'Sàn Boxing',
    },
    {
      name: 'Cầu lông phong trào · đang nhận đăng ký',
      subjectName: 'Cầu lông',
      roomName: 'Sân Cầu Lông',
    },
    {
      name: 'HIIT Đốt mỡ & Cardio · đang nhận đăng ký',
      subjectName: 'Fitness',
      roomName: 'Phòng Gym',
    },
    {
      name: 'Gym & Thể hình chuyên sâu · đang nhận đăng ký',
      subjectName: 'Gym',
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
  logger.info('Seed các lớp open mở rộng xong');
}
