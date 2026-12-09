import { PERMISSIONS } from '@scms/shared';
import { Router } from 'express';
import { authenticate } from '../../common/middlewares/auth.middleware.js';
import { authorize } from '../../common/middlewares/authorize.middleware.js';
import { validate } from '../../common/middlewares/validate.middleware.js';
import { list } from './audit.controller.js';
import { auditListSchema } from './audit.validation.js';

const router = Router();
router.get('/', authenticate, authorize(PERMISSIONS.AUDIT_READ), validate(auditListSchema), list);

export default router;
