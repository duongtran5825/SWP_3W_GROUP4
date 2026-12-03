import { PERMISSIONS } from '@scms/shared';
import { Router } from 'express';
import { authenticate } from '../../common/middlewares/auth.middleware.js';
import { authorize } from '../../common/middlewares/authorize.middleware.js';
import { validate } from '../../common/middlewares/validate.middleware.js';
import * as controller from './user.controller.js';
import { createUserSchema, listUsersSchema } from './user.validation.js';

const router = Router();

router.use(authenticate);

/** GET /users - Danh sách tài khoản (Màn 8) */
router.get('/', authorize(PERMISSIONS.USER_READ), validate(listUsersSchema), controller.list);

/** POST /users - Tạo tài khoản nhân viên (Màn 8 - Task S1-02) */
router.post(
  '/',
  authorize(PERMISSIONS.USER_CREATE),
  validate(createUserSchema),
  controller.create,
);

export default router;
