import { buildPageMeta, toPrismaPage } from '../../common/utils/pagination.js';
import { prisma } from '../../config/db.js';
import { USER_TEACHING_INCLUDE, withTeaching } from './coach-subject.service.js';
import { toPublicUser } from './user.mapper.js';

/**
 * Dieu kien where tu query tim kiem.
 * @param {{ search?: string, roleId?: number, status?: string }} filters
 */
const buildWhere = ({ search, roleId, status }) => ({
  ...(roleId && { roleId }),
  ...(status && { status }),
  ...(search && {
    OR: [
      { email: { contains: search } },
      { fullName: { contains: search } },
      { phone: { contains: search } },
    ],
  }),
});

/**
 * Danh sach tai khoan co phan trang + tim kiem (Màn 8 - Task S1-28).
 * @param {{ page: number, pageSize: number, search?: string, roleId?: number, status?: string }} query
 */
export const list = async (query) => {
  const where = buildWhere(query);
  const [items, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      include: USER_TEACHING_INCLUDE,
      orderBy: { id: 'desc' },
      ...toPrismaPage(query),
    }),
    prisma.user.count({ where }),
  ]);
  return {
    items: items.map((item) => withTeaching(toPublicUser(item))),
    meta: buildPageMeta({ ...query, total }),
  };
};
