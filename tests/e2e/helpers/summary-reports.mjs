import { prisma } from '../../../core/be/src/config/db.js';
import { TIME } from '../../../core/be/src/constants/index.js';

export async function seedDraft({ course, coach, member }) {
  const now = Date.now();
  const enrolledAt = new Date(now - TIME.MS_PER_DAY);
  const startAt = new Date(now - 2 * TIME.MS_PER_HOUR);
  const endAt = new Date(now - TIME.MS_PER_HOUR);

  await prisma.$transaction(async (db) => {
    await db.gymClass.update({
      where: { id: course.id },
      data: { status: 'COMPLETED', createdAt: enrolledAt },
    });
    await db.classEnrollment.create({
      data: { classId: course.id, memberId: member.id, enrolledBy: coach.id, enrolledAt },
    });
    const existing = await db.classSession.findFirstOrThrow({ where: { classId: course.id } });
    await db.classSession.update({
      where: { id: existing.id },
      data: { startAt, endAt, status: 'COMPLETED' },
    });
    await db.classSession.create({
      data: {
        classId: course.id,
        status: 'COMPLETED',
        startAt: new Date(now - 4 * TIME.MS_PER_HOUR),
        endAt: new Date(now - 3 * TIME.MS_PER_HOUR),
      },
    });
    await db.attendance.create({
      data: { sessionId: existing.id, memberId: member.id, actorId: coach.id, status: 'PRESENT' },
    });
    await db.courseSummary.create({
      data: {
        classId: course.id,
        coachId: coach.id,
        deadlineAt: new Date(now + TIME.MS_PER_DAY),
        items: { create: { memberId: member.id } },
      },
    });
  });
  return endAt;
}

export async function cleanupSummary({ course }) {
  const classId = course.id;
  await prisma.$transaction(async (db) => {
    const summary = await db.courseSummary.findUnique({ where: { classId }, select: { id: true } });
    if (!summary) return;
    const ratings = await db.courseRating.findMany({ where: { classId }, select: { id: true } });
    await db.auditLog.deleteMany({
      where: {
        OR: [
          { entity: 'CourseSummary', entityId: String(summary.id) },
          { entity: 'CourseRating', entityId: { in: ratings.map(({ id }) => String(id)) } },
        ],
      },
    });
    await db.classEvent.deleteMany({ where: { classId } });
    await db.courseRating.deleteMany({ where: { classId } });
    await db.courseSummaryItem.deleteMany({ where: { summaryId: summary.id } });
    await db.courseSummary.delete({ where: { id: summary.id } });
    await db.attendance.deleteMany({ where: { session: { classId } } });
  });
}

export async function seedRevenue({ course, member }) {
  // Thu lúc 00:00 ngày 01/06 và hoàn lúc 00:00 ngày 02/06 tại Việt Nam.
  const paidAt = new Date('2026-05-31T17:00:00Z');
  const completedAt = new Date('2026-06-01T17:00:00Z');
  const previousPaidAt = new Date(paidAt.getTime() - TIME.MS_PER_HOUR);
  const invoice = (suffix, amount, date) => ({
    code: `E2E12-${course.id}-${suffix}`,
    kind: 'COURSE',
    status: 'PAID',
    amount,
    paidAt: date,
    expiresAt: date,
    classId: course.id,
    userId: member.id,
  });

  await prisma.$transaction(async (db) => {
    await db.invoice.create({
      data: {
        ...invoice('current', 300_000, paidAt),
        payments: {
          create: [
            { provider: 'SEPAY', receivedAmount: 240_000, requestedAmount: 240_000, paidAt },
            { provider: 'CREDIT', receivedAmount: 60_000, requestedAmount: 60_000, paidAt },
          ],
        },
        refunds: {
          create: {
            amount: 40_000,
            status: 'DONE',
            reason: 'Dữ liệu kiểm thử S3-12',
            requestedById: member.id,
            completedAt,
          },
        },
      },
    });
    await db.invoice.create({
      data: {
        ...invoice('previous', 100_000, previousPaidAt),
        payments: {
          create: {
            provider: 'SEPAY',
            receivedAmount: 100_000,
            requestedAmount: 100_000,
            paidAt: previousPaidAt,
          },
        },
      },
    });
  });
}
