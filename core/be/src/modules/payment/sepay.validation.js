import { z } from 'zod';
import { VALIDATION } from '../../constants/index.js';

const MAX_MYSQL_INT = 2147483647;
const PAYMENT_ID = VALIDATION.PAYMENT_REFERENCE_MAX_LENGTH;
const amount = z
  .union([
    z.number(),
    z
      .string()
      .regex(/^\d+(?:\.0+)?$/)
      .transform(Number),
  ])
  .pipe(z.number().int().positive().max(MAX_MYSQL_INT));

/** Webhook JSON và bản ghi đồng bộ REST phải qua cùng kiểm tra trước khi ghi tiền. */
export const sepayWebhookSchema = {
  body: z
    .object({
      id: z
        .union([z.number().int().nonnegative(), z.string().trim().min(1).max(PAYMENT_ID)])
        .transform(String),
      transferType: z.enum(['in', 'out']),
      transferAmount: amount,
      gateway: z.string().trim().min(1),
      accountNumber: z.string().trim().min(1),
      subAccount: z.string().trim().nullish(),
      transactionDate: z.string().nullish(),
      code: z.string().nullish(),
      content: z.string().nullish(),
      referenceCode: z.string().trim().max(PAYMENT_ID).nullish(),
    })
    .passthrough(),
};
