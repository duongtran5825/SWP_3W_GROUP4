import { PERMISSIONS as P } from '@scms/shared';
import { Enums, prisma } from '../../config/db.js';
import { sendSuccess } from '../../common/utils/api-response.js';
import { teachingScope } from '../class/class-read.service.js';

/** Chỉ tổng hợp công việc người dùng được phép xem. */
export async function overview(req, res) {
  const allowed = (code) => req.permissions.has(code);
  const id = req.user.id;
  const jobs = {};
  if (allowed(P.SUPPORT_RECORD) || allowed(P.SUPPORT_RESOLVE)) {
    const S = Enums.SupportStatus;
    const status = allowed(P.SUPPORT_RESOLVE) ? S.ESCALATED : { in: [S.NEW, S.PROCESSING] };
    jobs.support = prisma.supportRequest.count({ where: { status } });
  }
  if (allowed(P.TRAINING_MANAGE_ASSIGNED)) {
    const gymClass = allowed(P.CLASS_READ_ALL) ? {} : teachingScope(id);
    jobs.awaiting = prisma.trainingWork.count({
      where: {
        gymClass,
        authorId: id,
        kind: { not: Enums.WorkKind.NOTICE },
        recipients: { some: { completedAt: null } },
      },
    });
  } else if (allowed(P.TRAINING_READ_OWN)) {
    jobs.pending = prisma.trainingRecipient.count({
      where: { memberId: id, completedAt: null, work: { kind: { not: Enums.WorkKind.NOTICE } } },
    });
  }
  const values = await Promise.all(Object.values(jobs));
  sendSuccess(res, {
    data: Object.fromEntries(Object.keys(jobs).map((key, i) => [key, values[i]])),
  });
}
