import { PERMISSIONS } from '@scms/shared';
import { Router } from 'express';
import { authenticate } from '../../common/middlewares/auth.middleware.js';
import { authorize } from '../../common/middlewares/authorize.middleware.js';
import { validate } from '../../common/middlewares/validate.middleware.js';
import { sendSuccess } from '../../common/utils/api-response.js';
import { memberEnrollments } from '../class/class-enrollment.controller.js';
import { memberEnrollmentsSchema } from '../class/class-enrollment.validation.js';
import * as controller from './member.controller.js';
import { summary } from './member-summary.service.js';
import {
  createMemberSchema,
  listMembersSchema,
  memberIdSchema,
  updateMemberSchema,
  updateOwnProfileSchema,
} from './member.validation.js';

const router = Router();

router.use(authenticate);

/** GET /members/summary - Thống kê tổng quan hội viên */
router.get('/summary', authorize(PERMISSIONS.MEMBER_READ), async (_req, res) =>
  sendSuccess(res, { data: await summary() }),
);

/** GET /members/me - Xem hồ sơ chính chủ */
router.get('/me', controller.getOwn);

/** PATCH /members/me - Cập nhật hồ sơ cá nhân chính chủ (Màn S20 - Task S1-31) */
router.patch('/me', validate(updateOwnProfileSchema), controller.updateOwn);

/** GET /members - Danh sách hội viên có phân trang, tìm kiếm & lọc */
router.get('/', authorize(PERMISSIONS.MEMBER_READ), validate(listMembersSchema), controller.list);

/** POST /members - Đăng ký hội viên tại quầy */
router.post(
  '/',
  authorize(PERMISSIONS.MEMBER_CREATE),
  validate(createMemberSchema),
  controller.create,
);

/** GET /members/:id - Xem chi tiết hội viên và các đăng ký khóa học (Màn S22 - Task S1-32) */
router.get(
  '/:id',
  authorize(PERMISSIONS.MEMBER_READ),
  validate(memberIdSchema),
  controller.getById,
);

router.get(
  '/:id/enrollments',
  authorize(PERMISSIONS.CLASS_ENROLL_FOR_MEMBER, PERMISSIONS.CLASS_READ_ALL),
  validate(memberEnrollmentsSchema),
  memberEnrollments,
);

/** PUT /members/:id - Nhân viên cập nhật thông tin hội viên */
router.put(
  '/:id',
  authorize(PERMISSIONS.MEMBER_UPDATE),
  validate(updateMemberSchema),
  controller.update,
);

export default router;
