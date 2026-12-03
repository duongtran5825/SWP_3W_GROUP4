import { Router } from 'express';
import { HEALTH_PATH } from './constants/index.js';
import authRoutes from './modules/auth/auth.routes.js';
import healthRoutes from './modules/health/health.routes.js';
import memberRoutes from './modules/member/member.routes.js';
import notificationRoutes from './modules/notification/notification.routes.js';
import permissionRoutes from './modules/permission/permission.routes.js';
import roleRoutes from './modules/role/role.routes.js';
import settingRoutes from './modules/setting/setting.routes.js';
import userRoutes from './modules/user/user.routes.js';

const router = Router();

router.use(HEALTH_PATH, healthRoutes);
router.use('/auth', authRoutes);
router.use('/members', memberRoutes);
router.use('/notifications', notificationRoutes);
router.use('/users', userRoutes);
router.use('/roles', roleRoutes);
router.use('/permissions', permissionRoutes);
router.use('/settings', settingRoutes);

export default router;
