import { PERMISSIONS } from '@scms/shared';
import { Router } from 'express';
import { authenticate } from '../../common/middlewares/auth.middleware.js';
import { authorize } from '../../common/middlewares/authorize.middleware.js';
import { validate } from '../../common/middlewares/validate.middleware.js';
import * as controller from './user.controller.js';
import {
  assignUserRoleSchema,
  coachSubjectsSchema,
  createUserSchema,
  listUsersSchema,
  updateUserStatusSchema,
  userIdSchema,
} from './user.validation.js';

const router = Router();

router.use(authenticate);

/** GET /users - Danh sách tài khoản (Màn 8) */
router.get('/', authorize(PERMISSIONS.USER_READ), validate(listUsersSchema), controller.list);
router.get('/teaching-subjects', authorize(PERMISSIONS.USER_UPDATE), controller.teachingSubjects);
router.put(
  '/:id/subjects',
  authorize(PERMISSIONS.USER_UPDATE),
  validate(coachSubjectsSchema),
  controller.updateSubjects,
);
router.patch(
  '/:id/status',
  authorize(PERMISSIONS.USER_DELETE),
  validate({ ...userIdSchema, ...updateUserStatusSchema }),
  controller.updateStatus,
);
router.patch(
  '/:id/role',
  authorize(PERMISSIONS.USER_ASSIGN_ROLE),
  validate({ ...userIdSchema, ...assignUserRoleSchema }),
  controller.assignRole,
);
router.post(
  '/:id/email-verification',
  authorize(PERMISSIONS.USER_VERIFY_EMAIL),
  validate(userIdSchema),
  controller.verifyEmail,
);

/** POST /users - Tạo tài khoản nhân viên (Màn 8 - Task S1-02) */
router.post('/', authorize(PERMISSIONS.USER_CREATE), validate(createUserSchema), controller.create);

export default router;
