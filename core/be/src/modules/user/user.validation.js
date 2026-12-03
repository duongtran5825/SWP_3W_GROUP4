import { z } from 'zod';
import { paginationQuerySchema } from '../../common/utils/pagination.js';
import { Enums } from '../../config/db.js';
import { VALIDATION } from '../../constants/index.js';

const idParam = z.object({ id: z.coerce.number().int().positive() });

export const listUsersSchema = {
  query: paginationQuerySchema.extend({
    search: z.string().trim().max(VALIDATION.SEARCH_MAX_LENGTH).optional(),
    roleId: z.coerce.number().int().positive().optional(),
    status: z.enum(Object.values(Enums.UserStatus)).optional(),
  }),
};

export const userIdSchema = { params: idParam };

export const updateUserStatusSchema = {
  body: z.object({ status: z.enum(Object.values(Enums.UserStatus)) }),
};

export const assignUserRoleSchema = {
  body: z.object({ roleId: z.number().int().positive() }),
};
