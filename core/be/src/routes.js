import { Router } from 'express';
import { HEALTH_PATH } from './constants/index.js';
import attendanceExcuseRoutes from './modules/attendance/attendance-excuse.routes.js';
import attendanceHistoryRoutes from './modules/attendance/attendance-history.routes.js';
import auditRoutes from './modules/audit/audit.routes.js';
import authRoutes from './modules/auth/auth.routes.js';
import cancellationHistoryRoutes from './modules/cancellation-history/cancellation-history.routes.js';
import cancellationRoutes from './modules/cancellation/cancellation.routes.js';
import classRoutes from './modules/class/class.routes.js';
import courseOrderRoutes from './modules/course-order/course-order.routes.js';
import courseHistoryRoutes from './modules/course-history/course-history.routes.js';
import courseSummaryRoutes from './modules/course-summary/course-summary.routes.js';
import healthRoutes from './modules/health/health.routes.js';
import memberRoutes from './modules/member/member.routes.js';
import notificationRoutes from './modules/notification/notification.routes.js';
import operatingFrameRoutes from './modules/operating-frame/operating-frame.routes.js';
import invoiceRoutes from './modules/payment/invoice.routes.js';
import paymentRoutes from './modules/payment/payment.routes.js';
import permissionRoutes from './modules/permission/permission.routes.js';
import profileRoutes from './modules/profile/profile.routes.js';
import reportRoutes from './modules/report/report.routes.js';
import {
  reconciliationRoutes,
  refundRoutes,
} from './modules/reconciliation/reconciliation.routes.js';
import roleRoutes from './modules/role/role.routes.js';
import roomTypeRoutes from './modules/room-type/room-type.routes.js';
import roomRoutes from './modules/room/room.routes.js';
import scheduleRoutes from './modules/schedule/schedule.routes.js';
import settingRoutes from './modules/setting/setting.routes.js';
import membershipFreezeRoutes from './modules/membership-freeze/membership-freeze.routes.js';
import subjectRoutes from './modules/subject/subject.routes.js';
import userRoutes from './modules/user/user.routes.js';

const router = Router();

router.use(HEALTH_PATH, healthRoutes);
router.use('/auth', authRoutes);
router.use('/audit-logs', auditRoutes);
router.use('/classes', classRoutes);
router.use('/', courseSummaryRoutes);
router.use('/', attendanceExcuseRoutes);
router.use('/', cancellationRoutes);
router.use('/course-cancellations', cancellationHistoryRoutes);
router.use('/invoices', invoiceRoutes);
router.use('/members', memberRoutes);
router.use('/notifications', notificationRoutes);
router.use('/', profileRoutes);
router.use('/operating-frames', operatingFrameRoutes);
router.use('/attendance/history', attendanceHistoryRoutes);
router.use('/users', userRoutes);
router.use('/roles', roleRoutes);
router.use('/permissions', permissionRoutes);
router.use('/', courseHistoryRoutes);
router.use('/reports', reportRoutes);
router.use('/rooms', roomRoutes);
router.use('/room-types', roomTypeRoutes);
router.use('/settings', settingRoutes);
router.use('/subjects', subjectRoutes);
router.use('/payments', paymentRoutes);
router.use('/reconciliations', reconciliationRoutes);
router.use('/refunds', refundRoutes);
router.use('/schedule', scheduleRoutes);
router.use('/', courseOrderRoutes);
router.use('/', membershipFreezeRoutes);

export default router;
