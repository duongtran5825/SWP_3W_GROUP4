import { PERMISSIONS } from '@scms/shared';
import { Router } from 'express';
import { authenticate } from '../../common/middlewares/auth.middleware.js';
import { authorize } from '../../common/middlewares/authorize.middleware.js';
import { validate } from '../../common/middlewares/validate.middleware.js';
import * as controller from './room.controller.js';
import { listRoomsSchema } from './room.validation.js';

const router = Router();

router.use(authenticate);
router.get('/', authorize(PERMISSIONS.ROOM_READ), validate(listRoomsSchema), controller.list);

export default router;
