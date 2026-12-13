import { hashPassword } from '../../../src/common/utils/password.js';
import { Enums, prisma } from '../../../src/config/db.js';
import { env } from '../../../src/config/env.js';
import { ROOM_WITH_TYPE } from '../../../src/modules/class/class-schedule.service.js';
import { DEMO_CLASSES } from './class-schedule.demo.js';
import { DEMO_COACHES, OPEN_CLASS_IMPORTS, ROOM_TYPE_PREFIX } from './open-class-import.data.js';

const ensureSubject = async (name) => {
  const subject = await prisma.subject.findUnique({ where: { name } });
  if (subject) {
    if (!subject.isActive) throw new Error(`Bộ môn "${name}" đang bị tắt`);
    return subject;
  }
  return prisma.subject.create({ data: { name, description: `Bộ môn demo ${name}.` } });
};

const ensureRoom = async ({ name, capacity, subject }) => {
  const room = await prisma.room.findUnique({ where: { name }, include: ROOM_WITH_TYPE });
  if (room) {
    if (
      !room.isActive ||
      !room.roomType?.isActive ||
      !room.roomType.subjects.some((item) => item.subjectId === subject.id)
    )
      throw new Error(`Phòng "${name}" không hoạt động hoặc không hỗ trợ ${subject.name}`);
    return room;
  }

  const roomTypeName = `${ROOM_TYPE_PREFIX}${name}`;
  let roomType = await prisma.roomType.findUnique({ where: { name: roomTypeName } });
  if (!roomType) {
    roomType = await prisma.roomType.create({
      data: {
        name: roomTypeName,
        description: `Phòng demo dành cho bộ môn ${subject.name}.`,
      },
    });
  }
  if (!roomType.isActive) throw new Error(`Loại phòng "${roomTypeName}" đang bị tắt`);
  await prisma.roomTypeSubject.upsert({
    where: { roomTypeId_subjectId: { roomTypeId: roomType.id, subjectId: subject.id } },
    update: {},
    create: { roomTypeId: roomType.id, subjectId: subject.id },
  });

  return prisma.room.create({
    data: {
      name,
      capacity,
      description: `Phòng demo phục vụ bộ môn ${subject.name}.`,
      roomTypeId: roomType.id,
    },
  });
};

const ensureCoachSubject = (coachId, subjectId) =>
  prisma.coachSubject.upsert({
    where: { coachId_subjectId: { coachId, subjectId } },
    update: {},
    create: { coachId, subjectId },
  });

const ensureCoach = async (data, role, passwordHash, subject) => {
  let coach = await prisma.user.findUnique({
    where: { email: data.email },
    include: { role: true },
  });
  if (coach) {
    if (coach.role.code !== 'COACH' || coach.status !== Enums.UserStatus.ACTIVE)
      throw new Error(`Tài khoản ${data.email} đã tồn tại nhưng không phải HLV hoạt động`);
  } else {
    coach = await prisma.user.create({
      data: {
        email: data.email,
        fullName: data.fullName,
        roleId: role.id,
        passwordHash,
        emailVerifiedAt: new Date(),
        status: Enums.UserStatus.ACTIVE,
      },
      include: { role: true },
    });
  }
  await ensureCoachSubject(coach.id, subject.id);
  return coach;
};

/** Thêm các bộ môn, phòng và HLV demo còn thiếu mà không sửa tài nguyên đã có. */
export const ensureOpenClassCatalog = async () => {
  const subjectNames = new Set(OPEN_CLASS_IMPORTS.map(({ subject }) => subject));
  const subjects = Object.fromEntries(
    await Promise.all([...subjectNames].map(async (name) => [name, await ensureSubject(name)])),
  );
  const [coachRole, passwordHash] = await Promise.all([
    prisma.role.findUniqueOrThrow({ where: { code: 'COACH' } }),
    hashPassword(env.SEED_MOCK_PASSWORD),
  ]);
  const coaches = Object.fromEntries(
    await Promise.all(
      DEMO_COACHES.map(async (data) => [
        data.email,
        await ensureCoach(data, coachRole, passwordHash, subjects[data.subject]),
      ]),
    ),
  );
  const catalog = [];
  for (const item of OPEN_CLASS_IMPORTS) {
    const definition = DEMO_CLASSES.find(({ key }) => key === item.key);
    if (!definition) throw new Error(`Không tìm thấy định nghĩa lớp "${item.key}"`);
    const subject = subjects[item.subject];
    const room = await ensureRoom({
      name: item.room,
      capacity: definition.capacity,
      subject,
    });
    catalog.push({ definition, subject, room, coach: coaches[item.coachEmail], slot: item.slot });
  }
  return catalog;
};
