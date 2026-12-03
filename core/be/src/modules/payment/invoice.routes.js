import { PERMISSIONS } from '@scms/shared';
import { Router } from 'express';
import { authenticate } from '../../common/middlewares/auth.middleware.js';
import { authorize } from '../../common/middlewares/authorize.middleware.js';
import { validate } from '../../common/middlewares/validate.middleware.js';
import * as controller from './invoice.controller.js';
import { invoiceParamsSchema } from './invoice.validation.js';

const router = Router();
const receiptPermissions = [
  PERMISSIONS.INVOICE_EXPORT,
  PERMISSIONS.INVOICE_EXPORT_OWN,
  PERMISSIONS.INVOICE_READ_OWN,
];

router.use(authenticate);
router.get(
  '/:id/receipt.pdf',
  authorize(...receiptPermissions),
  validate(invoiceParamsSchema),
  controller.downloadReceipt,
);
router.get(
  '/:id/receipt',
  authorize(...receiptPermissions),
  validate(invoiceParamsSchema),
  controller.getReceipt,
);

export default router;
