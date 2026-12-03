import { PERMISSIONS } from '@scms/shared';
import { sendSuccess } from '../../common/utils/api-response.js';
import * as invoiceService from './invoice.service.js';
import { createReceiptPdf } from './invoice-pdf.service.js';

/** GET /invoices/:id/receipt */
export const getReceipt = async (req, res) => {
  const receipt = await invoiceService.getReceipt(
    req.validated.params.id,
    req.user,
    req.permissions.has(PERMISSIONS.INVOICE_EXPORT),
  );
  sendSuccess(res, { data: receipt });
};

/** GET /invoices/:id/receipt.pdf */
export const downloadReceipt = async (req, res) => {
  const pdf = await createReceiptPdf(
    req.validated.params.id,
    req.user,
    req.permissions.has(PERMISSIONS.INVOICE_EXPORT),
  );
  res.type('application/pdf').attachment(`invoice-${req.validated.params.id}.pdf`).send(pdf);
};
