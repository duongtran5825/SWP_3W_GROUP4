/**
 * Gom tat ca route cua cac module. Them module moi => import va gan vao router o day.
 * Prefix chung (/api/v1) lay tu env.API_PREFIX trong app.js.
 */
import { Router } from 'express';
import { HEALTH_PATH } from './constants/index.js';
import healthRoutes from './modules/health/health.routes.js';

const router = Router();

router.use(HEALTH_PATH, healthRoutes);

export default router;
