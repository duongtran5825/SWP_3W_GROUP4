import { z } from 'zod';
import { paginationQuerySchema } from '../../common/utils/pagination.js';
import { VALIDATION } from '../../constants/index.js';

const id = z.coerce.number().int().positive();

/** Query danh bạ HLV; lọc theo tên và bộ môn để dùng ở màn hồ sơ công khai. */
export const coachListSchema = {
  query: paginationQuerySchema.extend({
    search: z.string().trim().max(VALIDATION.SEARCH_MAX_LENGTH).optional(),
    subjectId: id.optional(),
  }),
};

export const coachIdSchema = { params: z.object({ id }) };
