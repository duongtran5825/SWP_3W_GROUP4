import { randomUUID } from 'node:crypto';
import { hashPassword } from '../../../core/be/src/common/utils/password.js';
import { prisma } from '../../../core/be/src/config/db.js';
import { TIME } from '../../../core/be/src/constants/index.js';

export async function createPaymentFixture(prefix = 'e2e-s311') {
  const tag = `${prefix}-${randomUUID()}`;
  const password = `Test-${randomUUID()}`;
  const passwordHash = await hashPassword(password);
  const now = Date.now();
  const startAt = new Date(now + 2 * TIME.MS_PER_DAY);
  const endAt = new Date(startAt.getTime() + TIME.MS_PER_HOUR);

  return prisma.$transaction(async (db) => {
    const memberRole = await db.role.findUniqueOrThrow({ where: { code: 'MEMBER' } });
    const coachRole = await db.role.findUniqueOrThrow({ where: { code: 'COACH' } });
    const createUser = (name, roleId) =>
      db.user.create({
        data: {
          fullName: `${tag} ${name}`,
          email: `${tag}.${name}@scms.test`,
          roleId,
          passwordHash,
          emailVerifiedAt: new Date(now),
        },
      });
    const member = await createUser('member', memberRole.id);
    const coach = await createUser('coach', coachRole.id);
    const subject = await db.subject.create({ data: { name: tag } });
    const room = await db.room.create({ data: { name: tag, capacity: 8 } });
    const course = await db.gymClass.create({
      data: {
        name: tag,
        capacity: 8,
        price: 300_000,
        subjectId: subject.id,
        roomId: room.id,
        coachId: coach.id,
        startsOn: startAt,
        endsOn: endAt,
        weeklySchedule: [],
        registrationStartAt: new Date(now - TIME.MS_PER_HOUR),
        registrationEndAt: new Date(now + TIME.MS_PER_DAY),
        sessions: { create: { startAt, endAt } },
      },
    });
    return { tag, password, member, coach, subject, room, course };
  });
}

/** Chỉ xóa dữ liệu gắn với khóa, hội viên hoặc giao dịch của fixture. */
export async function cleanupPaymentFixture(fixture) {
  const userIds = [fixture.member.id, fixture.coach.id];
  const byId = { select: { id: true } };
  await prisma.$transaction(async (db) => {
    const invoices = await db.invoice.findMany({ where: { classId: fixture.course.id }, ...byId });
    const invoiceId = { in: invoices.map(({ id }) => id) };
    const logs = await db.paymentWebhookLog.findMany({
      where: { providerTransactionId: { startsWith: `${fixture.tag}:` } },
      ...byId,
    });
    const cases = await db.reconciliationCase.findMany({
      where: { OR: [{ invoiceId }, { webhookLogId: { in: logs.map(({ id }) => id) } }] },
      ...byId,
    });
    const caseId = { in: cases.map(({ id }) => id) };
    const refunds = await db.refund.findMany({
      where: { OR: [{ caseId }, { invoiceId }] },
      ...byId,
    });
    const enrollments = await db.classEnrollment.findMany({
      where: { classId: fixture.course.id },
      ...byId,
    });
    await db.notification.deleteMany({
      where: {
        OR: [
          { userId: { in: userIds } },
          ...logs.map(({ id }) => ({ dedupeKey: { startsWith: `sepay:${id}:` } })),
          ...cases.map(({ id }) => ({ dedupeKey: { startsWith: `case:${id}:` } })),
        ],
      },
    });
    await db.auditLog.deleteMany({
      where: {
        OR: [
          { userId: { in: userIds } },
          { entity: 'Invoice', entityId: { in: invoices.map(({ id }) => String(id)) } },
          { entity: 'ClassEnrollment', entityId: { in: enrollments.map(({ id }) => String(id)) } },
          { entity: 'ReconciliationCase', entityId: { in: cases.map(({ id }) => String(id)) } },
          { entity: 'Refund', entityId: { in: refunds.map(({ id }) => String(id)) } },
        ],
      },
    });
    await db.refund.deleteMany({ where: { id: { in: refunds.map(({ id }) => id) } } });
    await db.reconciliationCase.deleteMany({ where: { id: caseId } });
    await db.paymentWebhookLog.deleteMany({ where: { id: { in: logs.map(({ id }) => id) } } });
    await db.payment.deleteMany({ where: { invoiceId } });
    await db.classEnrollment.deleteMany({ where: { classId: fixture.course.id } });
    await db.invoice.deleteMany({ where: { id: invoiceId } });
    await db.gymClass.delete({ where: { id: fixture.course.id } });
    await db.room.delete({ where: { id: fixture.room.id } });
    await db.subject.delete({ where: { id: fixture.subject.id } });
    await db.user.deleteMany({ where: { id: { in: userIds } } });
  });
}
