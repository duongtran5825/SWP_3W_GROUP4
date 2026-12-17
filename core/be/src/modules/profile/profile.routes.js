import { PERMISSIONS as P } from '@scms/shared';
import express, { Router } from 'express';
import { ApiError } from '../../common/errors/api-error.js';
import { authenticate } from '../../common/middlewares/auth.middleware.js';
import { authorize } from '../../common/middlewares/authorize.middleware.js';
import { validate } from '../../common/middlewares/validate.middleware.js';
import { PROFILE_LIMITS } from '../../constants/profile.js';
import { coachIdSchema, coachListSchema } from './coach-directory.validation.js';
import * as controller from './profile.controller.js';
import * as v from './profile.validation.js';

const router = Router();
const rawImage = express.raw({
  type: ['image/jpeg', 'image/png', 'image/webp'],
  limit: PROFILE_LIMITS.AVATAR_BYTES,
});
const parseImage = (req, res, next) =>
  rawImage(req, res, (error) =>
    error ? next(ApiError.badRequest('Chọn ảnh JPG, PNG hoặc WebP, tối đa 2 MB')) : next(),
  );

// Endpoint tải và đọc avatar cá nhân dành cho tất cả người dùng đăng nhập (Member, Staff, Admin, Coach)
const ownAvatar = router.route('/me/avatar');
ownAvatar.all(authenticate);
ownAvatar.get(controller.ownPhoto('avatar'));
ownAvatar.put(parseImage, controller.uploadPhoto('avatar'));

router.get(
  '/me/coach-profile',
  authenticate,
  authorize(P.COACH_PROFILE_UPDATE_OWN),
  controller.ownCoach,
);
router.put(
  '/me/coach-profile',
  authenticate,
  authorize(P.COACH_PROFILE_UPDATE_OWN),
  validate(v.coachSchema),
  controller.saveCoach,
);
for (const kind of ['avatar', 'cover']) {
  const own = router.route('/me/coach-profile/' + kind);
  own.all(authenticate, authorize(P.COACH_PROFILE_UPDATE_OWN));
  own.get(controller.ownPhoto(kind));
  own.put(parseImage, controller.uploadPhoto(kind));
}

router.get(
  '/me/member-profile',
  authenticate,
  authorize(P.MEMBER_PROFILE_READ_OWN),
  controller.ownMember,
);
router.put(
  '/me/member-profile',
  authenticate,
  authorize(P.MEMBER_PROFILE_UPDATE_OWN),
  validate(v.memberSchema),
  controller.saveOwnMember,
);
router.get(
  '/members/:id/profile',
  authenticate,
  authorize(P.MEMBER_READ),
  validate(v.idSchema),
  controller.staffMember,
);
router.put(
  '/members/:id/profile',
  authenticate,
  authorize(P.MEMBER_UPDATE),
  validate(v.staffMemberSchema),
  controller.saveStaffMember,
);

router.get(
  '/coach/members',
  authenticate,
  authorize(P.MEMBER_PROFILE_VIEW_ASSIGNED),
  validate(v.studentListSchema),
  controller.assignedMembers,
);
router.get(
  '/coach/members/:id',
  authenticate,
  authorize(P.MEMBER_PROFILE_VIEW_ASSIGNED),
  validate(v.idSchema),
  controller.assignedMemberDetail,
);

router.use('/coaches', authenticate, authorize(P.COACH_PROFILE_READ));
router.get('/coaches/subjects', controller.coachSubjects);
router.get('/coaches', validate(coachListSchema), controller.listCoaches);
for (const kind of ['avatar', 'cover']) {
  router.get('/coaches/:id/' + kind, validate(coachIdSchema), controller.coachPhoto(kind));
}
router.get('/coaches/:id', validate(coachIdSchema), controller.coachDetail);

export default router;
