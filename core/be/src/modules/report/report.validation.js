import { z } from 'zod';

const date = z.string().date();
const groupBy = z.enum(['day', 'week', 'month', 'quarter', 'year']);
const id = z.coerce.number().int().positive().optional();
const filters = z
  .object({
    from: date,
    to: date,
    groupBy: groupBy.default('day'),
    compare: z.literal('previous').optional(),
    classId: id,
    memberId: id,
    planId: id,
  })
  .strict();
const rangeIsValid = ({ from, to }) => to >= from;

export const dashboardSchema = {
  query: filters.refine(rangeIsValid, 'Khoảng báo cáo không hợp lệ'),
};
export const exportReportSchema = {
  query: filters
    .extend({ format: z.enum(['csv', 'xlsx', 'pdf']).default('xlsx') })
    .refine(rangeIsValid, 'Khoảng báo cáo không hợp lệ'),
};
