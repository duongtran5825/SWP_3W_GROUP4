import { Router } from 'express';
import { PERMISSIONS } from '@scms/shared';
import { authenticate } from '../../common/middlewares/auth.middleware.js';
import { authorize } from '../../common/middlewares/authorize.middleware.js';
import { validate } from '../../common/middlewares/validate.middleware.js';
import * as controller from './payment.controller.js';
import invoiceRoutes from './invoice.routes.js';
import sepayRoutes from './sepay.routes.js';
import { invoiceListSchema, cashPaymentSchema } from './payment.validation.js';

const router = Router();
router.use('/invoices', invoiceRoutes);
router.use('/sepay', sepayRoutes);
router.use(authenticate);
router.get(
  '/me',
  authorize(PERMISSIONS.PAYMENT_READ_OWN, PERMISSIONS.PAYMENT_READ_ALL),
  validate(invoiceListSchema),
  controller.listPayments,
);
router.get(
  '/',
  authorize(PERMISSIONS.PAYMENT_READ_ALL),
  validate(invoiceListSchema),
  controller.listPayments,
);
router.post(
  '/invoices/:invoiceId/cash',
  authorize(PERMISSIONS.PAYMENT_RECORD_CASH),
  validate(cashPaymentSchema),
  controller.collectCash,
);
router.post('/invoices/expiry', controller.triggerExpiry);
export default router;
