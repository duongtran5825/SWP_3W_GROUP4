import { Router } from 'express';
import { HEALTH_PATH } from './constants/index.js';
import healthRoutes from './modules/health/health.routes.js';
import userRoutes from './modules/user/user.routes.js';

const router = Router();

router.use(HEALTH_PATH, healthRoutes);
router.use('/users', userRoutes);

export default router;
