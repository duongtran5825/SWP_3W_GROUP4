/**
 * Entry point: chay `npm run dev` (node --watch) hoac `npm start`.
 */
import { app } from './app.js';
import { prisma } from './config/db.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { startNoShowWorker } from './modules/attendance/no-show.job.js';
import { startClassEventWorker } from './modules/class/class-event.service.js';
import { startWaitlistWorker } from './modules/class/class-waitlist.service.js';
import { startCourseCompletionWorker } from './modules/course-summary/course-completion.job.js';
import { startInvoiceExpiryWorker } from './modules/payment/invoice-expiry.job.js';

import { startMembershipReminderJob } from './modules/notification/notification.job.js';
const stopReminders = startMembershipReminderJob();
const server = app.listen(env.PORT, () => {
  logger.info(`API san sang tai http://localhost:${env.PORT}${env.API_PREFIX} (${env.NODE_ENV})`);
  logger.info(`Swagger UI san sang tai http://localhost:${env.PORT}/docs (${env.NODE_ENV})`);
});
const stopClassEventWorker = startClassEventWorker();
const stopCourseCompletionWorker = startCourseCompletionWorker();
const stopWaitlistWorker = startWaitlistWorker();
const stopInvoiceExpiryWorker = startInvoiceExpiryWorker();
const stopNoShowWorker = startNoShowWorker();

/**
 * Tat server nhe nhang: ngung nhan request moi, dong ket noi DB.
 * @param {string} signal
 */
const shutdown = async (signal) => {
  logger.info({ signal }, 'Dang tat server...');
  stopClassEventWorker();
  stopCourseCompletionWorker();
  stopWaitlistWorker();
  stopInvoiceExpiryWorker();
  stopNoShowWorker();
  stopReminders();
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('unhandledRejection', (reason) => {
  logger.fatal({ reason }, 'Unhandled promise rejection');
  process.exit(1);
});
