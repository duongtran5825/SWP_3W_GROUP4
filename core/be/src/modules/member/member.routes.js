import { Router } from 'express';
import { authenticate } from '../../common/middlewares/auth.middleware.js';
import { validate } from '../../common/middlewares/validate.middleware.js';
import * as controller from './member.controller.js';
import { updateOwnProfileSchema } from './member.validation.js';

const router = Router();

router.use(authenticate);

/** PATCH /members/me - Cập nhật hồ sơ cá nhân (Màn S20 - Task S1-31) */
router.patch('/me', validate(updateOwnProfileSchema), controller.updateOwn);

export default router;
