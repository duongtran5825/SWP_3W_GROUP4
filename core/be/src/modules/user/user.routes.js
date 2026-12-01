import { PERMISSIONS } from '@scms/shared';
import { Router } from 'express';
import { authenticate } from '../../common/middlewares/auth.middleware.js';
import { authorize } from '../../common/middlewares/authorize.middleware.js';
import { validate } from '../../common/middlewares/validate.middleware.js';
import * as controller from './user.controller.js';
import { listUsersSchema } from './user.validation.js';

const router = Router();

router.use(authenticate);

/** GET /users - Danh sách tài khoản (Màn 8) */
router.get('/', authorize(PERMISSIONS.USER_READ), validate(listUsersSchema), controller.list);

export default router;
