import { SETTING_KEYS } from '@scms/shared';
import { ApiError } from '../../common/errors/api-error.js';
import { prisma } from '../../config/db.js';
import { env } from '../../config/env.js';
import { AUDIT_ACTIONS, ENTITIES, SEPAY } from '../../constants/index.js';
import { processSepayWebhook } from '../payment/sepay-webhook.service.js';
import * as settingService from '../setting/setting.service.js';
import { listSepayTransactions } from './sepay-transaction-list.service.js';

/** Chuyển một giao dịch của API danh sách SePay về đúng dạng payload webhook. */
export const toWebhookPayload = (item) => ({
  id: String(item.id),
  gateway: item.bank_brand_name,
  transactionDate: item.transaction_date,
  accountNumber: item.account_number,
  code: item.code || null,
  content: item.transaction_content,
  transferType: Number(item.amount_in) > 0 ? SEPAY.TRANSFER_IN : 'out',
  transferAmount: Number(item.amount_in) > 0 ? Number(item.amount_in) : Number(item.amount_out),
  referenceCode: item.reference_number,
});

/**
 * UC-PAY-14 bước 4: lấy giao dịch tiền vào trong khoảng thời gian và xử lý những giao dịch chưa có
 * trong nhật ký như một webhook. Mỗi ID SePay chỉ được ghi nhận tiền một lần (BR-17).
 * @param {{ from: Date, to: Date }} range
 * @param {{ id: number }} actor
 * @returns {Promise<{ fetched: number, processed: Record<string, number> }>}
 */
export const syncFromSepay = async ({ from, to }, actor) => {
  if (!env.SEPAY_API_TOKEN)
    throw ApiError.businessRule(
      'Trung tâm chưa kết nối API SePay nên chưa đồng bộ tự động được. Vui lòng đối chiếu sao kê thủ công.',
    );
  if (from >= to) throw ApiError.badRequest('Thời điểm bắt đầu phải trước thời điểm kết thúc');
  const account = (await settingService.getValue(SETTING_KEYS.PAYMENT_ACCOUNT_NUMBER))?.trim();
  if (!account) throw ApiError.businessRule('Chưa cấu hình tài khoản nhận tiền để đồng bộ SePay');
  const transactions = await listSepayTransactions({ from, to }, account);
  const processed = {};
  for (const item of transactions.filter((tx) => Number(tx.amount_in) > 0)) {
    const { status } = await processSepayWebhook(toWebhookPayload(item));
    processed[status] = (processed[status] ?? 0) + 1;
  }
  await prisma.auditLog.create({
    data: {
      userId: actor.id,
      action: AUDIT_ACTIONS.UPDATE,
      entity: ENTITIES.RECONCILIATION_CASE,
      meta: { action: 'SEPAY_SYNC', from, to, fetched: transactions.length, processed },
    },
  });
  return { fetched: transactions.length, processed };
};
