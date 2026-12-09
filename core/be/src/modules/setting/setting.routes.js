import { PERMISSIONS, SETTING_DEFINITIONS } from '@scms/shared';
import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../../common/middlewares/auth.middleware.js';
import { authorize } from '../../common/middlewares/authorize.middleware.js';
import { validate } from '../../common/middlewares/validate.middleware.js';
import { sendSuccess } from '../../common/utils/api-response.js';
import { prisma } from '../../config/db.js';
import { TIME } from '../../constants/index.js';
import { settingService } from './setting.service.js';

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
  const updated = await settingService.updateMany(req.validated.body.items, req.user);
  sendSuccess(res, { data: updated, message: 'Cập nhật cấu hình thành công' });
});

export default router;
