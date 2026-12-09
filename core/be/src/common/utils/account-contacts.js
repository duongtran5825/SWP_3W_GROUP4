import { prisma } from '../../config/db.js';
import { ApiError } from '../errors/api-error.js';

const getContactConditions = ({ email, phone }) => [
  ...(email ? [{ email }] : []),
  ...(phone ? [{ phone: { in: [phone, phone.replace(/^0/, '+84')] } }] : []),
];

/**
 * Kiểm tra email và số điện thoại chưa bị tài khoản khác sử dụng (bao gồm định dạng +84 cũ).
 * @param {{ email?: string, phone?: string|null }} contacts
 * @param {number} [excludeId]
 * @param {import('@prisma/client').PrismaClient} [db]
 */
export const ensureUniqueContacts = async ({ email, phone }, excludeId, db = prisma) => {
  const conditions = getContactConditions({ email, phone });
  if (!conditions.length) return;
  const duplicate = await db.user.findFirst({
    where: { OR: conditions, ...(excludeId && { id: { not: excludeId } }) },
    select: { email: true, phone: true },
  });
  if (!duplicate) return;
  const field = email && duplicate.email?.toLowerCase() === email ? 'email' : 'phone';
  const message = field === 'email' ? 'Email đã được sử dụng' : 'Số điện thoại đã được sử dụng';
  throw ApiError.conflict(message, [{ field, message }]);
};
