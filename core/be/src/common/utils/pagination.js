import { z } from 'zod';
import { PAGINATION } from '../../constants/index.js';

/**
 * Zod schema cho query phan trang, dung chung: validate({ query: paginationQuerySchema.extend({...}) })
 */
export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(PAGINATION.DEFAULT_PAGE),
  pageSize: z.coerce
    .number()
    .int()
    .min(1)
    .max(PAGINATION.MAX_PAGE_SIZE)
    .default(PAGINATION.DEFAULT_PAGE_SIZE),
});

/**
 * Chuyen { page, pageSize } thanh { skip, take } cho Prisma.
 * @param {{ page?: number, pageSize?: number }} query
 */
export const toPrismaPage = ({
  page = PAGINATION.DEFAULT_PAGE,
  pageSize = PAGINATION.DEFAULT_PAGE_SIZE,
} = {}) => {
  const p = Number(page) || PAGINATION.DEFAULT_PAGE;
  const ps = Number(pageSize) || PAGINATION.DEFAULT_PAGE_SIZE;
  return {
    skip: (p - 1) * ps,
    take: ps,
  };
};

/**
 * Meta phan trang tra ve FE.
 * @param {{ page?: number, pageSize?: number, total?: number }} input
 */
export const buildPageMeta = ({
  page = PAGINATION.DEFAULT_PAGE,
  pageSize = PAGINATION.DEFAULT_PAGE_SIZE,
  total = 0,
} = {}) => {
  const p = Number(page) || PAGINATION.DEFAULT_PAGE;
  const ps = Number(pageSize) || PAGINATION.DEFAULT_PAGE_SIZE;
  return {
    page: p,
    pageSize: ps,
    total,
    totalPages: Math.ceil(total / ps) || 0,
  };
};
