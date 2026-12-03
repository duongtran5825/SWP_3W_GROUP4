import { buildPageMeta, toPrismaPage } from '../../common/utils/pagination.js';
import { ensureUniqueContacts } from '../../common/utils/account-contacts.js';
import { ApiError } from '../../common/errors/api-error.js';
import { recordAudit } from '../../common/utils/audit.js';
import { hashPassword } from '../../common/utils/password.js';
import { prisma } from '../../config/db.js';
import { AUDIT_ACTIONS, ENTITIES } from '../../constants/index.js';
import { USER_TEACHING_INCLUDE, withTeaching } from './coach-subject.service.js';
import { USER_WITH_ROLE, toPublicUser } from './user.mapper.js';

/**
 * Tạo tài khoản nhân viên và gán vai trò được chọn (Màn 8 - Task S1-02).
 * @param {{ email: string, password: string, fullName: string, phone?: string, roleId: number }} data
 * @param {{ id: number }} actor
 * @returns {Promise<object>}
 */
export const create = async ({ password, roleId, ...data }, actor) => {
  await ensureUniqueContacts(data);

  const role = await prisma.role.findUnique({
    where: { id: roleId },
    select: { id: true },
  });
  if (!role) {
    throw ApiError.notFound('Không tìm thấy vai trò');
  }

  const user = await prisma.user.create({
    data: {
      ...data,
      roleId: role.id,
      passwordHash: await hashPassword(password),
      emailVerifiedAt: new Date(),
    },
    include: USER_WITH_ROLE,
  });

  recordAudit({
    userId: actor.id,
    action: AUDIT_ACTIONS.CREATE,
    entity: ENTITIES.USER,
    entityId: user.id,
  });

  return toPublicUser(user);
};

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
