import { Enums, prisma } from '../../src/config/db.js';
import { env } from '../../src/config/env.js';
import { logger } from '../../src/config/logger.js';
import { TIME } from '../../src/constants/index.js';
import { SAMPLE_WORKS } from './training-work-samples.js';

/** Replace training works with the demo sample set. */
export async function seedSampleTrainingWorks() {
  const admin = await prisma.user.findFirst({
    where: { email: env.SEED_ADMIN_EMAIL },
    select: { id: true },
  });
  const gymClass = await prisma.gymClass.findFirst({
    where: { status: { in: [Enums.ClassStatus.OPEN, Enums.ClassStatus.CLOSED] } },
    include: {
      enrollments: {
        where: { status: Enums.EnrollmentStatus.BOOKED },
        select: { memberId: true },
      },
    },
    orderBy: { id: 'asc' },
  });
  if (!gymClass || !gymClass.coachId) {
    logger.warn('Chưa có lớp học nào trong DB để seed bài tập');
    return;
  }
  await prisma.trainingWork.deleteMany({});
  const now = new Date();
  let createdCount = 0;
  const authorId = admin?.id || gymClass.coachId;
  const memberIds = gymClass.enrollments.map(({ memberId }) => memberId);
  for (const sample of SAMPLE_WORKS) {
    const dueAt = sample.daysAhead
      ? new Date(now.getTime() + sample.daysAhead * TIME.MS_PER_DAY)
      : null;
    const work = await prisma.trainingWork.create({
      data: {
        authorId,
        classId: gymClass.id,
        kind: sample.kind,
        title: sample.title,
        instructions: sample.instructions,
        dueAt,
        ...(memberIds.length > 0 && {
          recipients: { create: memberIds.map((memberId) => ({ memberId })) },
        }),
      },
    });
    if (sample.kind !== Enums.WorkKind.NOTICE && memberIds.length > 0) {
      await prisma.trainingRecipient.updateMany({
        where: { workId: work.id, memberId: memberIds[0] },
        data: { completedAt: new Date(now.getTime() - TIME.MS_PER_HOUR) },
      });
    }
    createdCount++;
  }
  logger.info({ created: createdCount }, 'Seed training works xong');
}
