import { PERMISSIONS } from '@scms/shared';
import { Router } from 'express';
import { authenticate } from '../../common/middlewares/auth.middleware.js';
import { authorize } from '../../common/middlewares/authorize.middleware.js';
import { validate } from '../../common/middlewares/validate.middleware.js';
import { sendSuccess } from '../../common/utils/api-response.js';
import { listGrouped, settingService } from './setting.service.js';
import { updateSettingsSchema } from './setting.validation.js';

const router = Router();
router.use(authenticate);
router.get('/', authorize(PERMISSIONS.SETTING_READ), async (_req, res) => {
  sendSuccess(res, { data: await listGrouped() });
});

router.put(
  '/',
  authorize(PERMISSIONS.SETTING_UPDATE),
  validate(updateSettingsSchema),
  async (req, res) => {
    const updated = await settingService.updateMany(req.validated.body.items, req.user);
    sendSuccess(res, { data: updated, message: 'Cập nhật cấu hình thành công' });
  },
);

export default router;
