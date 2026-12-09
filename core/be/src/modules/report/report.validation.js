import { z } from 'zod';

const date = z.string().date();
const groupBy = z.enum(['day', 'week', 'month', 'quarter', 'year']);
const reportQuerySchema = z.object({
  from: date,
  to: date,
  groupBy: groupBy.default('day'),
  compare: z.enum(['previous']).optional(),
});

export const revenueReportSchema = { query: reportQuerySchema.strict() };
export const exportReportSchema = {
  query: reportQuerySchema.extend({ format: z.enum(['csv', 'xlsx', 'pdf']).default('xlsx') }).strict(),
};
