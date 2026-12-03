import { PERMISSIONS } from '@scms/shared';
import { Router } from 'express';
import { authenticate } from '../../common/middlewares/auth.middleware.js';
import { authorize } from '../../common/middlewares/authorize.middleware.js';
import * as controller from './coach.controller.js';

const router = Router();

router.use(authenticate);
router.get('/schedule', authorize(PERMISSIONS.SCHEDULE_VIEW_TEACHING), controller.schedule);
router.get('/classes/:classId/members', authorize(PERMISSIONS.CLASS_VIEW_ROSTER), controller.roster);

export default router;
