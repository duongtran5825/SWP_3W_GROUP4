import { PERMISSIONS as P } from '@scms/shared';
import { Router } from 'express';
import { authenticate } from '../../common/middlewares/auth.middleware.js';
import { authorize } from '../../common/middlewares/authorize.middleware.js';
import { validate } from '../../common/middlewares/validate.middleware.js';
import * as controller from './profile.controller.js';
import { coachIdSchema, coachListSchema } from './coach-directory.validation.js';

const router = Router();
router.use('/coaches', authenticate, authorize(P.COACH_PROFILE_READ));
router.get('/coaches/subjects', controller.coachSubjects);
router.get('/coaches', validate(coachListSchema), controller.listCoaches);
router.get('/coaches/:id/avatar', validate(coachIdSchema), controller.coachAvatar);
router.get('/coaches/:id', validate(coachIdSchema), controller.coachDetail);

export default router;
