import { Router } from 'express';
import { PERMISSIONS } from '@scms/shared';
import { authenticate } from '../../common/middlewares/auth.middleware.js';
import { authorize } from '../../common/middlewares/authorize.middleware.js';
import { validate } from '../../common/middlewares/validate.middleware.js';
import * as controller from './report.controller.js';
import { exportReportSchema, revenueReportSchema } from './report.validation.js';

const router = Router();
router.use(authenticate);
router.get(
  '/revenue',
  authorize(PERMISSIONS.REPORT_VIEW),
  validate(revenueReportSchema),
  controller.revenue,
);
router.get(
  '/export',
  authorize(PERMISSIONS.REPORT_VIEW),
  validate(exportReportSchema),
  controller.exportReport,
);
export default router;
