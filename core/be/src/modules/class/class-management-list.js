import { buildPageMeta, toPrismaPage } from '../../common/utils/pagination.js';
import { Enums, prisma } from '../../config/db.js';
import { CLASS_INCLUDE, PUBLIC_PERSON, toClassView } from './class.mapper.js';

async function loadPage(db, ids) {
  const page = await db.gymClass.findMany({
    where: { id: { in: ids } },
    include: {
      ...CLASS_INCLUDE,
      coach: { select: { ...PUBLIC_PERSON, coachProfile: { select: { avatarMime: true } } } },
    },
  });
  const items = new Map(
    page.map(({ coach, ...item }) => [
      item.id,
      toClassView({
        ...item,
        coach: {
          id: coach.id,
          fullName: coach.fullName,
          avatarAvailable: Boolean(coach.coachProfile?.avatarMime),
        },
      }),
    ]),
  );

  return ids.map((id) => items.get(id));
}

/** Tổng hợp theo cùng phạm vi quyền và bộ lọc, trước khi phân trang. */
export async function managementList(query, where, now) {
  const { skip, take } = toPrismaPage(query);
  const direction = query.direction ?? 'asc';
  const field = query.sortBy;
  const orderBy =
    field && field !== 'enrolledCount' ? [{ [field]: direction }, { id: 'desc' }] : { id: 'desc' };
  return prisma.$transaction(async (db) => {
    const rows = await db.gymClass.findMany({
      where,
      orderBy,
      select: {
        id: true,
        status: true,
        capacity: true,
        _count: {
          select: {
            enrollments: { where: { status: Enums.EnrollmentStatus.BOOKED } },
            waitlist: {
              where: { status: Enums.WaitlistStatus.OFFERED, offeredUntil: { gt: now } },
            },
          },
        },
        enrollments: {
          where: {
            status: Enums.EnrollmentStatus.PENDING_PAYMENT,
            invoice: { status: Enums.InvoiceStatus.PENDING },
          },
          select: { id: true },
        },
      },
    });
    const members = await db.classEnrollment.groupBy({
      by: ['memberId'],
      where: { gymClass: where, status: Enums.EnrollmentStatus.BOOKED },
    });
    if (field === 'enrolledCount')
      rows.sort(
        (a, b) => (a._count.enrollments - b._count.enrollments) * (direction === 'asc' ? 1 : -1),
      );
    const ids = rows.slice(skip, skip + take).map((row) => row.id);
    const open = rows.filter((row) => row.status === Enums.ClassStatus.OPEN);
    const stats = {
      open: open.length,
      members: members.length,
      full: open.filter(
        (row) =>
          row._count.enrollments + row._count.waitlist + row.enrollments.length >= row.capacity,
      ).length,
    };
    return {
      data: await loadPage(db, ids),
      meta: { ...buildPageMeta({ ...query, total: rows.length }), stats },
    };
  });
}
