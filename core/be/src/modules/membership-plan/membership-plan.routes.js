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

const LIMIT = { CODE: 50, NAME: 100, DESCRIPTION: 500, DAYS: 3650, PRICE: 2147483647 };
const router = Router();
router.use(authenticate);
const text = (max) => z.string().trim().min(1).max(max);
const body = z
  .object({
    code: text(LIMIT.CODE),
    name: text(LIMIT.NAME),
    description: z.string().trim().max(LIMIT.DESCRIPTION).nullish(),
    price: z.number().int().positive().max(LIMIT.PRICE),
    durationDays: z.number().int().min(1).max(LIMIT.DAYS),
    isActive: z.boolean(),
  })
  .strict();
router.get('/', authorize(P.MEMBERSHIP_PLAN_READ), async (req, res) => {
  const where = req.permissions.has(P.MEMBERSHIP_PLAN_UPDATE)
    ? {}
    : { isActive: true, status: Enums.MembershipPlanStatus.SELLING };
  sendSuccess(res, {
    data: await prisma.membershipPlan.findMany({ where, orderBy: { price: 'asc' } }),
  });
});
async function save(req, res) {
  const values = req.validated.body;
  const planId = req.validated.params?.id;
  const fields = {
    ...values,
    status: values.isActive
      ? Enums.MembershipPlanStatus.SELLING
      : Enums.MembershipPlanStatus.STOPPED,
  };
  const data = await prisma.$transaction(async (db) => {
    const duplicate = await db.membershipPlan.findFirst({
      where: {
        OR: [{ name: values.name }, { code: values.code }],
        ...(planId && { id: { not: planId } }),
      },
    });
    if (duplicate) throw ApiError.conflict('Tên hoặc mã gói đã tồn tại');
    const item = planId
      ? await db.membershipPlan.update({ where: { id: planId }, data: fields })
      : await db.membershipPlan.create({ data: fields });
    await writeScheduleAudit(db, req.user, {
      action: planId ? AUDIT_ACTIONS.UPDATE : AUDIT_ACTIONS.CREATE,
      entity: 'MembershipPlan',
      entityId: item.id,
      meta: { price: item.price, durationDays: item.durationDays, isActive: item.isActive },
    });
    return item;
  });
  sendSuccess(res, { data });
}
router.post('/', authorize(P.MEMBERSHIP_PLAN_CREATE), validate({ body }), save);
router.put(
  '/:id',
  authorize(P.MEMBERSHIP_PLAN_UPDATE),
  validate({ body, params: z.object({ id: z.coerce.number().int().positive() }) }),
  save,
);
export default router;
