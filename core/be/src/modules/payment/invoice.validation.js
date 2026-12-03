import { z } from 'zod';

const id = z.coerce.number().int().positive();

export const invoiceParamsSchema = {
  params: z.object({ id }),
};
