import { ERROR_CODES } from '@scms/shared';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { validate } from '../../common/middlewares/validate.middleware.js';
import { authenticate } from '../../common/middlewares/auth.middleware.js';
import { env } from '../../config/env.js';
import { TIME } from '../../constants/index.js';
import * as controller from './auth.controller.js';
import {
  changePasswordSchema,
  loginSchema,
  passwordResetConfirmSchema,
  passwordResetRequestSchema,
  passwordResetTokenSchema,
  registerSchema,
} from './auth.validation.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MINUTES * TIME.MS_PER_MINUTE,
  limit: env.AUTH_RATE_LIMIT_MAX,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    code: ERROR_CODES.RATE_LIMITED,
    message: `Bạn đã thử quá nhiều lần. Vui lòng thử lại sau ${env.RATE_LIMIT_WINDOW_MINUTES} phút.`,
  },
});

/** POST /auth/login - Đăng nhập (Màn 1 - Task S1-01) */
router.post('/login', authLimiter, validate(loginSchema), controller.login);
router.get('/me', authenticate, controller.me);
router.post('/logout', authenticate, controller.logout);
router.post(
  '/password-changes',
  authLimiter,
  authenticate,
  validate(changePasswordSchema),
  controller.changePassword,
);

/** POST /auth/register - Đăng ký tài khoản (Màn 1 - Task S1-30) */
router.post('/register', authLimiter, validate(registerSchema), controller.register);
router.post(
  '/password-resets',
  authLimiter,
  validate(passwordResetRequestSchema),
  controller.requestPasswordReset,
);
router.post(
  '/password-resets/validate',
  authLimiter,
  validate(passwordResetTokenSchema),
  controller.validatePasswordReset,
);
router.post(
  '/password-resets/confirm',
  authLimiter,
  validate(passwordResetConfirmSchema),
  controller.confirmPasswordReset,
);

/** Task S2-35: Xác minh email */
router.post(
  '/email-verifications',
  authLimiter,
  validate(passwordResetRequestSchema),
  controller.requestEmailVerification,
);
router.post(
  '/email-verifications/confirm',
  authLimiter,
  validate(passwordResetTokenSchema),
  controller.confirmEmailVerification,
);

/** Task S2-36: Liên hệ hỗ trợ */
router.get('/support-contacts', controller.getSupportContacts);

export default router;
