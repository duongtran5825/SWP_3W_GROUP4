import { buildPageMeta, toPrismaPage } from '../../common/utils/pagination.js';
import { prisma } from '../../config/db.js';

/** Áp dụng cùng bộ lọc cho danh sách và tổng số dòng; chỉ lấy ID và tên tài khoản thực hiện. */
export const list = async (query) => {
  const { userId, search, action, entity, entityId, from, to } = query;
  const where = {
    ...(userId && { userId }),
    ...(search && { user: { fullName: { contains: search } } }),
    ...(action && { action }),
    ...(entity && { entity }),
    ...(entityId && { entityId }),
    ...((from || to) && { createdAt: { ...(from && { gte: from }), ...(to && { lte: to }) } }),
  };
  const [items, total] = await prisma.$transaction([
    prisma.auditLog.findMany({
      where,
      include: { user: { select: { id: true, fullName: true } } },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      ...toPrismaPage(query),
    }),
    prisma.auditLog.count({ where }),
  ]);
  return { items, meta: buildPageMeta({ ...query, total }) };
};
