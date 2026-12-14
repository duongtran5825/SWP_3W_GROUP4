import { PERMISSIONS as P } from '@scms/shared';
import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../../common/middlewares/auth.middleware.js';
import { authorize } from '../../common/middlewares/authorize.middleware.js';
import { validate } from '../../common/middlewares/validate.middleware.js';
import { sendSuccess } from '../../common/utils/api-response.js';
import { ApiError } from '../../common/errors/api-error.js';
import { prisma, Enums } from '../../config/db.js';
import { writeScheduleAudit } from '../../common/utils/schedule-transaction.js';
import { AUDIT_ACTIONS } from '../../constants/index.js';

const LIMIT = { CATEGORY: 60, SUBJECT: 160, NOTE: 2000 };
const router = Router();
router.use(authenticate, authorize(P.SUPPORT_RECORD, P.SUPPORT_RESOLVE));
const text = (max) => z.string().trim().min(1).max(max);
const id = z.coerce.number().int().positive();
const person = { id: true, fullName: true };
const create = z
  .object({
    memberId: id,
    subject: text(LIMIT.SUBJECT),
    category: text(LIMIT.CATEGORY),
    note: text(LIMIT.NOTE),
  })
  .strict();
const S = Enums.SupportStatus;
router.get('/', async (req, res) => {
  const data = await prisma.supportRequest.findMany({
    include: {
      member: { select: person },
      history: { include: { actor: { select: person } }, orderBy: { id: 'asc' } },
    },
    orderBy: { updatedAt: 'desc' },
  });
  sendSuccess(res, { data });
});
router.post('/', authorize(P.SUPPORT_RECORD), validate({ body: create }), async (req, res) => {
  const { note, ...fields } = req.validated.body;
  const data = await prisma.$transaction(async (db) => {
    const member = await db.user.findFirst({
      where: { id: fields.memberId, role: { isDefault: true } },
    });
    if (!member) throw ApiError.notFound('Không tìm thấy hội viên');
    const item = await db.supportRequest.create({
      data: { ...fields, history: { create: { actorId: req.user.id, note, status: S.NEW } } },
    });
    await writeScheduleAudit(db, req.user, {
      action: AUDIT_ACTIONS.CREATE,
      entity: 'SupportRequest',
      entityId: item.id,
    });
    return item;
  });
  sendSuccess(res, { data });
});
const change = z
  .object({
    status: z.enum([S.PROCESSING, S.ESCALATED, S.RESOLVED]),
    note: text(LIMIT.NOTE),
    previous: z.nativeEnum(S),
  })
  .strict();
router.patch('/:id', validate({ params: z.object({ id }), body: change }), async (req, res) => {
  const { status, note, previous } = req.validated.body;
  const requestId = req.validated.params.id;
  if (previous === S.ESCALATED && !req.permissions.has(P.SUPPORT_RESOLVE))
    throw ApiError.forbidden();
  if (previous === S.RESOLVED) throw ApiError.businessRule('Yêu cầu đã xử lý');
  await prisma.$transaction(async (db) => {
    const updated = await db.supportRequest.updateMany({
      where: { id: requestId, status: previous },
      data: { status },
    });
    if (!updated.count) throw ApiError.conflict('Trạng thái đã thay đổi. Hãy tải lại.');
    await db.supportUpdate.create({ data: { requestId, actorId: req.user.id, status, note } });
    await writeScheduleAudit(db, req.user, {
      action: AUDIT_ACTIONS.UPDATE,
      entity: 'SupportRequest',
      entityId: requestId,
      meta: { status },
    });
  });
  sendSuccess(res);
});
export default router;
