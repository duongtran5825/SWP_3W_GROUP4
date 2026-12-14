import { z } from 'zod';
import { Enums } from '../../config/db.js';
const LIMIT = { RATING: 5, TITLE: 120, RESULT: 500, NOTE: 2000, BODY: 4000 };
const id = z.coerce.number().int().positive();
export const params = z.object({ id });
const text = (max) => z.string().trim().min(1).max(max);
export const details = z
  .object({
    title: text(LIMIT.TITLE),
    instructions: text(LIMIT.BODY),
    dueAt: z.iso
      .datetime()
      .transform((value) => new Date(value))
      .nullable(),
  })
  .strict();
export const create = details.extend({
  classId: id,
  memberId: id.optional(),
  kind: z.nativeEnum(Enums.WorkKind),
});
export const feedback = z
  .object({
    memberId: id,
    result: text(LIMIT.RESULT),
    note: text(LIMIT.NOTE),
    rating: z.number().int().min(1).max(LIMIT.RATING),
    version: z.number().int().nonnegative(),
  })
  .strict();

export const completion = z.object({ done: z.boolean() }).strict();
