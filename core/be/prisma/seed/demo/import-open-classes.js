import { PERMISSIONS } from '@scms/shared';
import { ApiError } from '../../../src/common/errors/api-error.js';
import { vietnamDate } from '../../../src/common/utils/vietnam-date.js';
import { Enums, prisma } from '../../../src/config/db.js';
import { env } from '../../../src/config/env.js';
import { logger } from '../../../src/config/logger.js';
import { TIME } from '../../../src/constants/index.js';
import { createCourseOrder } from '../../../src/modules/course-order/course-order.service.js';
import { enroll } from '../../../src/modules/class/class-enrollment.service.js';
import * as classReadService from '../../../src/modules/class/class-read.service.js';
import * as classService from '../../../src/modules/class/class.service.js';
import { enrichClassView } from '../../../src/modules/class/class-booking-policy.service.js';
import { DEMO_CLASS_WEEKS } from './class-schedule.demo.js';
import { ensureOpenClassCatalog } from './open-class-import.catalog.js';
import { OPEN_CLASS_PREFIX, TARGET_CAPACITY_RATIO } from './open-class-import.data.js';

const DAYS_PER_WEEK = 7;

const findActor = () =>
  prisma.user.findFirstOrThrow({
    where: {
      status: Enums.UserStatus.ACTIVE,
      role: {
        AND: [PERMISSIONS.CLASS_CREATE, PERMISSIONS.CLASS_ENROLL_FOR_MEMBER].map((code) => ({
          permissions: { some: { permission: { code } } },
        })),
      },
    },
    select: { id: true },
  });

const importClass = async ({ definition, subject, room, coach, slot }, actor) => {
  const name = `${OPEN_CLASS_PREFIX}${definition.name}`;
  let gymClass = await prisma.gymClass.findFirst({ where: { name } });
  if (!gymClass) {
    const now = Date.now();
    const weeks = DEMO_CLASS_WEEKS * DAYS_PER_WEEK * TIME.MS_PER_DAY;
    const tail = DAYS_PER_WEEK * TIME.MS_PER_DAY;
    gymClass = await classService.create(
      {
        name,
        description: `Lớp ${subject.name} do ${coach.fullName} phụ trách.`,
        subjectId: subject.id,
        roomId: room.id,
        coachId: coach.id,
        capacity: Math.min(definition.capacity, room.capacity),
        price: definition.price,
        startsOn: vietnamDate(new Date(now + TIME.MS_PER_DAY)),
        endsOn: vietnamDate(new Date(now + weeks)),
        weeklySchedule: [{ dayOfWeek: slot[0], startTime: slot[1], endTime: slot[2] }],
        registrationStartAt: new Date(now).toISOString(),
        registrationEndAt: new Date(now + weeks - tail).toISOString(),
        status: Enums.ClassStatus.OPEN,
      },
      actor,
    );
  } else if (
    gymClass.status !== Enums.ClassStatus.OPEN ||
    gymClass.registrationEndAt <= new Date()
  ) {
    throw new Error(`Lớp "${name}" đã tồn tại nhưng không còn mở`);
  }
  return gymClass;
};

const getHeldMemberIds = async (classId) => {
  const now = new Date();
  const rows = await prisma.classEnrollment.findMany({
    where: {
      classId,
      OR: [
        { status: Enums.EnrollmentStatus.BOOKED },
        {
          status: Enums.EnrollmentStatus.PENDING_PAYMENT,
          invoice: { status: Enums.InvoiceStatus.PENDING, expiresAt: { gt: now } },
        },
      ],
    },
    select: { memberId: true },
  });
  return new Set(rows.map(({ memberId }) => memberId));
};

const seedClassMembers = async (gymClass, members, actor) => {
  const targetCount = Math.ceil(gymClass.capacity * TARGET_CAPACITY_RATIO);
  const enrolled = await getHeldMemberIds(gymClass.id);
  for (const member of members) {
    if (enrolled.size >= targetCount) break;
    if (enrolled.has(member.id)) continue;
    try {
      const result =
        gymClass.price > 0
          ? await createCourseOrder(
              { classId: gymClass.id, memberId: member.id, channel: Enums.InvoiceChannel.COUNTER },
              actor,
            )
          : await enroll(gymClass.id, member.id, actor);
      if (result.queued) break;
      enrolled.add(member.id);
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      logger.debug(
        { class: gymClass.name, reason: error.message },
        'Bỏ qua hội viên không đủ điều kiện vào lớp demo',
      );
    }
  }
  return { target: targetCount, held: enrolled.size };
};

const verifyClassApi = async (classes, member) => {
  return Promise.all(
    classes.map(async ({ id, name }) => {
      const result = await classReadService.list(
        { page: 1, pageSize: 20, scope: 'open', search: name },
        { user: member, permissions: new Set([PERMISSIONS.CLASS_READ]) },
      );
      const listed = result.data.find((item) => item.id === id);
      if (!listed) throw new Error(`API lớp mở không trả về "${name}"`);
      const { status, capacity, heldSeats, enrolledCount } = await enrichClassView(
        listed,
        member.id,
      );
      return { name, status, capacity, heldSeats, enrolledCount };
    }),
  );
};

const importOpenClasses = async () => {
  if (env.NODE_ENV === 'production') throw new Error('Không nhập dữ liệu demo vào production');
  const actor = await findActor();
  const members = await prisma.user.findMany({
    where: { status: Enums.UserStatus.ACTIVE, role: { isDefault: true } },
    select: { id: true, email: true },
    orderBy: { id: 'asc' },
  });
  const demoMembers = members.filter(
    ({ email }) =>
      /^member\d+@scms\.local$/i.test(email ?? '') ||
      /^history\.member\d+@scms\.test$/i.test(email ?? ''),
  );
  if (!demoMembers.length) throw new Error('Không tìm thấy hội viên demo đang hoạt động');
  const catalog = await ensureOpenClassCatalog();
  const classes = [];
  const enrollmentResults = [];
  for (const item of catalog) {
    const gymClass = await importClass(item, actor);
    classes.push(gymClass);
    enrollmentResults.push(await seedClassMembers(gymClass, demoMembers, actor));
  }
  const apiData = await verifyClassApi(classes, demoMembers[0]);
  const incomplete = enrollmentResults.some(({ target, held }) => held < target);
  const summary = {
    classes: apiData,
    enrollmentTargetsReached: !incomplete,
    demoMembersAvailable: demoMembers.length,
  };
  if (incomplete) logger.warn(summary, 'Đã nhập lớp nhưng có lớp chưa đạt sĩ số mục tiêu');
  else logger.info(summary, 'Đã nhập 5 lớp và xác minh qua API danh sách lớp');
  return summary;
};

importOpenClasses()
  .catch((error) => {
    logger.error({ err: error }, 'Không hoàn tất nhập lớp demo');
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
