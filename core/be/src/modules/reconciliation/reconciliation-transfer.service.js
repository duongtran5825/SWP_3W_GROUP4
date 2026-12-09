import { ApiError } from '../../common/errors/api-error.js';
import { Enums } from '../../config/db.js';
import { SEPAY, VALIDATION } from '../../constants/index.js';

// Webhook và các thao tác đối soát giữ cùng khóa lịch khi kiểm tra và ghi tiền.
const assertReferenceNotPaid = async (tx, reference) => {
  const payment = await tx.payment.findFirst({
    where: {
      reference,
      provider: { in: [Enums.PaymentProvider.MANUAL, Enums.PaymentProvider.SEPAY] },
    },
    select: { id: true },
  });
  if (payment) throw ApiError.conflict('Mã tham chiếu đã được ghi nhận cho một khoản thanh toán');
};

/** Xác nhận tay chỉ dành cho khoản tiền chưa xuất hiện trong webhook hoặc sổ thanh toán. */
export const assertUnusedBankReference = async (tx, reference) => {
  await assertReferenceNotPaid(tx, reference);
  const webhook = await tx.paymentWebhookLog.findFirst({
    where: {
      transferType: SEPAY.TRANSFER_IN,
      payload: { path: '$.referenceCode', equals: reference },
    },
    select: { id: true },
  });
  if (webhook)
    throw ApiError.conflict('SePay đã nhận giao dịch này. Vui lòng xử lý giao dịch đã có');
};

/** Lấy số tiền theo chứng cứ SePay để API gán phiếu không tự thay đổi khoản thực nhận. */
export const readUnallocatedTransfer = async (tx, log) => {
  if (log.status !== Enums.WebhookLogStatus.NEEDS_REVIEW)
    throw ApiError.conflict('Giao dịch SePay không còn chờ đối soát');
  const amount = log.transferAmount;
  if (log.transferType !== SEPAY.TRANSFER_IN || !Number.isSafeInteger(amount) || amount <= 0)
    throw ApiError.businessRule('Giao dịch đối soát phải là khoản tiền vào có số tiền hợp lệ');

  const bankReference = log.payload?.referenceCode;
  const reference =
    (typeof bankReference === 'string' && bankReference.trim()) || log.providerTransactionId;
  if (!reference || reference.length > VALIDATION.PAYMENT_REFERENCE_MAX_LENGTH)
    throw ApiError.businessRule('Mã tham chiếu giao dịch SePay không hợp lệ');
  await assertReferenceNotPaid(tx, reference);
  return { amount, reference };
};
