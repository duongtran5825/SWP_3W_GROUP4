import { buildPageMeta, toPrismaPage } from '../../common/utils/pagination.js';
import { prisma } from '../../config/db.js';

const ROOM_TYPE_SUMMARY = {
  roomType: { select: { id: true, name: true } },
};

/** Lấy danh sách phòng theo bộ lọc và phân trang. */
export const list = async (query) => {
  const where = {
    ...(query.isActive !== undefined && { isActive: query.isActive }),
    ...(query.search && { name: { contains: query.search } }),
  };
  const [items, total] = await prisma.$transaction([
    prisma.room.findMany({
      where,
      include: ROOM_TYPE_SUMMARY,
      orderBy: { id: 'desc' },
      ...toPrismaPage(query),
    }),
    prisma.room.count({ where }),
  ]);

  return { items, meta: buildPageMeta({ ...query, total }) };
};
