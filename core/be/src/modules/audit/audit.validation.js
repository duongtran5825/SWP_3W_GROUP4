import { z } from 'zod';
import { paginationQuerySchema } from '../../common/utils/pagination.js';
import { VALIDATION } from '../../constants/index.js';

const text = z.string().trim().max(VALIDATION.SEARCH_MAX_LENGTH).optional();
const instant = z
  .union([z.iso.date(), z.iso.datetime({ offset: true })])
  .transform((value) => new Date(value));

export const auditListSchema = {
  query: paginationQuerySchema
    .extend({
      userId: z.coerce.number().int().positive().optional(),
      search: text,
      action: text,
      entity: text,
      entityId: text,
      from: instant.optional(),
      to: instant.optional(),
    })
    .strict()
    .refine(({ from, to }) => !from || !to || from <= to, {
      path: ['to'],
      message: 'Thời điểm kết thúc phải từ thời điểm bắt đầu trở đi',
    }),
};
