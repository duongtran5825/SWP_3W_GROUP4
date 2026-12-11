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
  type: ['image/jpeg', 'image/png'],
  limit: PROFILE_LIMITS.AVATAR_BYTES,
});
const parseImage = (req, res, next) =>
  rawImage(req, res, (error) =>
    error ? next(ApiError.badRequest('Ảnh phải là JPG/PNG, tối đa 2 MB')) : next(),
  );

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
router.get(
  '/me/coach-profile/avatar',
  authenticate,
  authorize(P.COACH_PROFILE_UPDATE_OWN),
  controller.ownAvatar,
);
router.put(
  '/me/coach-profile/avatar',
  authenticate,
  authorize(P.COACH_PROFILE_UPDATE_OWN),
  parseImage,
  controller.uploadAvatar,
);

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
router.get('/coaches/:id/avatar', validate(coachIdSchema), controller.coachAvatar);
router.get('/coaches/:id', validate(coachIdSchema), controller.coachDetail);

export default router;
