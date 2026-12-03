import { PERMISSIONS, SETTING_DEFINITIONS, getSettingValidationError } from '@scms/shared';
import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../../common/middlewares/auth.middleware.js';
import { authorize } from '../../common/middlewares/authorize.middleware.js';
import { validate } from '../../common/middlewares/validate.middleware.js';
import { ApiError } from '../../common/errors/api-error.js';
import { sendSuccess } from '../../common/utils/api-response.js';
import { prisma } from '../../config/db.js';
import { AUDIT_ACTIONS, ENTITIES, TIME } from '../../constants/index.js';

const router = Router();
const updateSchema = {
  body: z.object({
    items: z.array(z.object({ key: z.string().min(1), value: z.string() })).min(1),
  }),
};

router.use(authenticate);
router.get('/', authorize(PERMISSIONS.SETTING_READ), async (_req, res) => {
  const rows = await prisma.systemSetting.findMany({ orderBy: [{ group: 'asc' }, { key: 'asc' }] });
  const groups = new Map();
  for (const row of rows) {
    const definition = SETTING_DEFINITIONS.find((item) => item.key === row.key);
    if (!definition) continue;
    const items = groups.get(row.group) ?? [];
    items.push({ ...definition, ...row });
    groups.set(row.group, items);
  }
  sendSuccess(res, {
    data: [...groups].map(([group, items]) => ({ group, timeZone: TIME.VIETNAM_ZONE, items })),
  });
});

router.put('/', authorize(PERMISSIONS.SETTING_UPDATE), validate(updateSchema), async (req, res) => {
  const items = req.validated.body.items;
  if (new Set(items.map(({ key }) => key)).size !== items.length)
    throw ApiError.badRequest('Cấu hình bị lặp');
  for (const item of items) {
    const definition = SETTING_DEFINITIONS.find(({ key }) => key === item.key);
    if (!definition) throw ApiError.notFound('Không tìm thấy cấu hình');
    const error = getSettingValidationError(definition, item.value);
    if (error) throw ApiError.badRequest(error, [{ field: item.key, message: error }]);
  }
  const updated = await prisma.$transaction(async (tx) => {
    const result = [];
    for (const { key, value } of items) {
      const before = await tx.systemSetting.findUnique({ where: { key } });
      if (!before) throw ApiError.notFound('Không tìm thấy cấu hình');
      const after = await tx.systemSetting.update({ where: { key }, data: { value } });
      await tx.auditLog.create({
        data: {
          userId: req.user.id,
          action: AUDIT_ACTIONS.UPDATE,
          entity: ENTITIES.SETTING,
          entityId: key,
          meta: { before: before.value, after: value },
        },
      });
      result.push(after);
    }
    return result;
  });
  sendSuccess(res, { data: updated, message: 'Cập nhật cấu hình thành công' });
});

export default router;
