import { ApiError } from '../../common/errors/api-error.js';
import { Enums } from '../../config/db.js';
import { assertPurchaseHold } from '../purchase-change/course-change-policy.service.js';
import { assertCoursePaymentWindow } from './course-payment-window.service.js';
import { bankPaymentTime } from './sepay-time.js';

/** Tiền đã vào ngân hàng nhưng không thể nhận vào khóa thì lưu đối soát, không throw mất log. */
export const checkCourseTransfer = async (db, invoice, payload) => {
  const decisionAt = new Date();
  if (invoice.kind !== Enums.InvoiceKind.COURSE && decisionAt >= invoice.expiresAt) {
    return {
      rejection: { reason: Enums.ReconciliationReason.LATE, note: 'Hoá đơn đã hết hạn thanh toán' },
    };
  }
  const timing = bankPaymentTime(payload, invoice, decisionAt);
  if (timing.error)
    return { rejection: { reason: Enums.ReconciliationReason.LATE, note: timing.error } };
  try {
    await assertCoursePaymentWindow(invoice, {
      now: decisionAt,
      paidAt: timing.paidAt,
      provider: Enums.PaymentProvider.SEPAY,
    });
    await assertPurchaseHold(db, invoice, decisionAt);
    return { ...timing, decisionAt };
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    const reason =
      error.details?.type === Enums.ReconciliationReason.SCHEDULE_CONFLICT
        ? Enums.ReconciliationReason.SCHEDULE_CONFLICT
        : Enums.ReconciliationReason.LATE;
    return { rejection: { reason, note: error.message } };
  }
};
