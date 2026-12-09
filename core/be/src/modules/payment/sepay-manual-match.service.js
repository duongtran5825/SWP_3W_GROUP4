import { Enums } from '../../config/db.js';
import { SEPAY } from '../../constants/index.js';

const { ReconciliationReason: REASON, ReconciliationStatus: STATUS } = Enums;

/**
 * Callback đầu tiên có thể là khoản đã xác nhận tay. Nếu khoản đó đã có dấu vết SePay,
 * một ID mới gửi tới hóa đơn PAID phải được đưa vào đối soát thay vì bỏ qua.
 */
export const findManualPaymentForTransfer = async (tx, payload, invoice) => {
  const reference = payload.referenceCode?.trim();
  if (!reference) return null;
  const amount = Math.round(payload.transferAmount);
  // Mã hóa đơn trong nội dung chuyển khoản có thể khác hóa đơn được quản lý gán tay.
  const payment = await tx.payment.findFirst({
    where: { provider: Enums.PaymentProvider.MANUAL, reference, receivedAmount: amount },
    select: { invoiceId: true },
  });
  if (!payment || invoice?.status !== Enums.InvoiceStatus.PAID) return payment;

  // Phiếu đóng do gán đúng tiền, hoặc phiếu thiếu/thừa, đều có khoản tiền đã ghi nhận.
  const logs = await tx.paymentWebhookLog.findMany({
    where: {
      invoiceId: payment.invoiceId,
      transferType: SEPAY.TRANSFER_IN,
      transferAmount: amount,
      providerTransactionId: { not: null },
      OR: [
        { status: Enums.WebhookLogStatus.DUPLICATE },
        {
          reconciliationCase: {
            OR: [
              { reason: { in: [REASON.UNDERPAID, REASON.OVERPAID] } },
              {
                reason: { in: [REASON.NO_MATCH, REASON.LATE, REASON.SCHEDULE_CONFLICT] },
                status: STATUS.MATCHED,
              },
            ],
          },
        },
      ],
    },
    select: { payload: true },
  });
  const alreadyLinked = logs.some(({ payload: stored }) => {
    const value = stored?.referenceCode;
    return typeof value === 'string' && value.trim() === reference;
  });
  return alreadyLinked ? null : payment;
};
