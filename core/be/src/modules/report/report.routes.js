import { PERMISSIONS } from '@scms/shared';
import { Router } from 'express';
import { authenticate } from '../../common/middlewares/auth.middleware.js';
import { authorize } from '../../common/middlewares/authorize.middleware.js';
import { validate } from '../../common/middlewares/validate.middleware.js';
import * as controller from './report.controller.js';
import { dashboardSchema, exportReportSchema } from './report.validation.js';

const router = Router();
router.use(authenticate, authorize(PERMISSIONS.REPORT_VIEW));
router.get('/members', validate(dashboardSchema), controller.getMembers);
router.get('/members/export', validate(exportReportSchema), controller.exportMemberReport);
router.get('/dashboard', validate(dashboardSchema), controller.getDashboard);
router.get('/revenue', validate(dashboardSchema), controller.getDashboard);
router.get('/export', validate(exportReportSchema), controller.exportReport);
export default router;
