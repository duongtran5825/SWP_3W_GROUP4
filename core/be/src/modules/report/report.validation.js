import { z } from 'zod';

const date = z.string().date();
const groupBy = z.enum(['day', 'week', 'month', 'quarter', 'year']);
export const exportReportSchema = {
  query: z
    .object({
      from: date,
      to: date,
      groupBy: groupBy.default('day'),
      compare: z.enum(['previous']).optional(),
      format: z.enum(['csv', 'xlsx', 'pdf']).default('xlsx'),
    })
    .strict(),
};
