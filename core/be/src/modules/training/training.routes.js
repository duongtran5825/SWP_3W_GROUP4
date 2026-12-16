import { overview } from './dashboard.js';
import { saveFeedback } from './feedback.js';
import { PERMISSIONS as P } from '@scms/shared';
import { Router } from 'express';
import { params, create, details, feedback, completion } from './training.validation.js';
import { authenticate } from '../../common/middlewares/auth.middleware.js';
import { authorize } from '../../common/middlewares/authorize.middleware.js';
import { validate } from '../../common/middlewares/validate.middleware.js';
import { sendSuccess } from '../../common/utils/api-response.js';
import { ApiError } from '../../common/errors/api-error.js';
import { prisma, Enums } from '../../config/db.js';
import {
  withScheduleTransaction,
  writeScheduleAudit,
} from '../../common/utils/schedule-transaction.js';
import { AUDIT_ACTIONS } from '../../constants/index.js';

import { createForUsers } from '../notification/notification.service.js';
import { teachingScope } from '../class/class-read.service.js';

const router = Router();
router.use(authenticate);
router.get('/overview', authorize(P.DASHBOARD_VIEW), overview);
const teach = authorize(P.TRAINING_MANAGE_ASSIGNED);
const own = authorize(P.TRAINING_READ_OWN);
const person = { id: true, fullName: true };
const sessionScope = (coachId) => ({ OR: [{ coachId }, { coachId: null, gymClass: { coachId } }] });
const workInclude = { gymClass: { select: { name: true } }, author: { select: person } };
const historyInclude = {
  session: { select: { startAt: true, gymClass: { select: { name: true } } } },
  member: { select: person },
};
const historyOrder = { session: { startAt: 'desc' } };

router.get('/assigned', teach, async (req, res) => {
  const authorId = req.user.id;
  const isManager = req.permissions.has(P.CLASS_READ_ALL);
  const scope = isManager ? {} : teachingScope(authorId);
  const workWhere = isManager ? { gymClass: scope } : { authorId, gymClass: scope };
  const [classes, work, history] = await prisma.$transaction([
    prisma.gymClass.findMany({
      where: { ...scope, status: { in: [Enums.ClassStatus.OPEN, Enums.ClassStatus.CLOSED] } },
      select: {
        id: true,
        name: true,
        enrollments: {
          where: { status: Enums.EnrollmentStatus.BOOKED },
          select: { member: { select: person } },
        },
      },
      orderBy: { name: 'asc' },
    }),
    prisma.trainingWork.findMany({
      where: workWhere,
      include: { ...workInclude, recipients: { include: { member: { select: person } } } },
      orderBy: { id: 'desc' },
    }),
    prisma.sessionFeedback.findMany({
      where: req.permissions.has(P.ATTENDANCE_MANAGE) ? {} : { session: sessionScope(authorId) },
      include: historyInclude,
      orderBy: historyOrder,
    }),
  ]);
  sendSuccess(res, { data: { classes, work, history } });
});

router.get('/mine', own, async (req, res) => {
  const memberId = req.user.id;
  const [work, history] = await prisma.$transaction([
    prisma.trainingWork.findMany({
      where: { recipients: { some: { memberId } } },
      include: { ...workInclude, recipients: { where: { memberId } } },
      orderBy: { id: 'desc' },
    }),
    prisma.sessionFeedback.findMany({
      where: { memberId },
      include: historyInclude,
      orderBy: historyOrder,
    }),
  ]);
  sendSuccess(res, { data: { work, history } });
});

function checkDeadline(dueAt) {
  if (dueAt && dueAt <= new Date()) throw ApiError.businessRule('Hạn hoàn thành phải ở tương lai');
}

router.post('/work', teach, validate({ body: create }), async (req, res) => {
  const { classId, memberId, ...fields } = req.validated.body;
  checkDeadline(fields.dueAt);
  const authorId = req.user.id;
  const data = await withScheduleTransaction(async (db) => {
    const group = await db.gymClass.findFirst({
      where: {
        id: classId,
        ...(req.permissions.has(P.CLASS_READ_ALL) ? {} : teachingScope(authorId)),
        status: { in: [Enums.ClassStatus.OPEN, Enums.ClassStatus.CLOSED] },
      },
      select: {
        name: true,
        enrollments: {
          where: { status: Enums.EnrollmentStatus.BOOKED, memberId },
          select: { memberId: true },
        },
      },
    });
    if (!group) throw ApiError.forbidden();
    if (!group.enrollments.length)
      throw ApiError.businessRule('Không có học viên phù hợp trong lớp');
    const work = await db.trainingWork.create({
      data: { ...fields, authorId, classId, recipients: { create: group.enrollments } },
    });
    await createForUsers({
      db,
      userIds: group.enrollments.map((row) => row.memberId),
      kind: Enums.NotificationKind.TRAINING_PLAN_PUBLISHED,
      title: fields.title,
      message: group.name + ' · ' + fields.instructions,
      eventKey: 'work:' + work.id,
    });
    await writeScheduleAudit(db, req.user, {
      action: AUDIT_ACTIONS.CREATE,
      entity: 'TrainingWork',
      entityId: work.id,
      meta: { classId },
    });
    return work;
  });
  sendSuccess(res, { data });
});

router.put('/work/:id', teach, validate({ params, body: details }), async (req, res) => {
  const {
    body,
    params: { id: workId },
  } = req.validated;
  checkDeadline(body.dueAt);
  await withScheduleTransaction(async (db) => {
    const work = await db.trainingWork.findFirst({
      where: {
        id: workId,
        authorId: req.user.id,
        gymClass: req.permissions.has(P.CLASS_READ_ALL) ? {} : teachingScope(req.user.id),
      },
      include: { recipients: true },
    });
    if (!work) throw ApiError.forbidden();
    if (work.recipients.some((row) => row.completedAt))
      throw ApiError.conflict('Đã có học viên hoàn thành. Hãy giao bài mới.');
    const saved = await db.trainingWork.update({ where: { id: workId }, data: body });
    await createForUsers({
      db,
      userIds: work.recipients.map((row) => row.memberId),
      kind: Enums.NotificationKind.TRAINING_PLAN_PUBLISHED,
      title: 'Cập nhật · ' + body.title,
      message: body.instructions,
      eventKey: 'update:' + workId + ':' + saved.updatedAt.getTime(),
    });
    await writeScheduleAudit(db, req.user, {
      action: AUDIT_ACTIONS.UPDATE,
      entity: 'TrainingWork',
      entityId: workId,
    });
  });
  sendSuccess(res);
});

router.patch(
  '/work/:id/completion',
  own,
  validate({ params, body: completion }),
  async (req, res) => {
    const workId = req.validated.params.id;
    await withScheduleTransaction(async (db) => {
      const result = await db.trainingRecipient.updateMany({
        where: { workId, memberId: req.user.id, work: { kind: { not: Enums.WorkKind.NOTICE } } },
        data: { completedAt: req.validated.body.done ? new Date() : null },
      });
      if (!result.count) throw ApiError.forbidden();
    });
    sendSuccess(res);
  },
);

router.put('/sessions/:id', teach, validate({ params, body: feedback }), saveFeedback);
export default router;
