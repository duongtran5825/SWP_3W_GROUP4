import { ApiError } from '../../common/errors/api-error.js';
import { ensureUniqueContacts } from '../../common/utils/account-contacts.js';
import { recordAudit } from '../../common/utils/audit.js';
import { hashPassword } from '../../common/utils/password.js';
import { prisma } from '../../config/db.js';
import { AUDIT_ACTIONS, ENTITIES } from '../../constants/index.js';
import { verifiedEmailChange } from '../auth/email-token.service.js';
import { USER_WITH_ROLE, toPublicUser } from '../user/user.mapper.js';

/**
 * Lấy role mặc định dành cho hội viên.
 * @returns {Promise<object>}
 */
const getDefaultMemberRole = async () => {
  const defaultRole = await prisma.role.findFirst({
    where: { isDefault: true },
  });

  if (!defaultRole) {
    throw ApiError.businessRule('Hệ thống chưa cấu hình vai trò mặc định cho hội viên');
  }

  return defaultRole;
};

/**
 * Đăng ký hội viên tại quầy bằng vai trò mặc định của hệ thống (Task S1-05).
 * @param {{ email?: string, password: string, fullName: string, phone: string }} data
 * @param {{ id: number }} actor
 * @returns {Promise<object>}
 */
export const create = async ({ password, ...data }, actor) => {
  await ensureUniqueContacts(data);
  const defaultRole = await getDefaultMemberRole();

  const user = await prisma.user.create({
    data: {
      ...data,
      passwordHash: await hashPassword(password),
      roleId: defaultRole.id,
      ...(data.email && { emailVerifiedAt: new Date() }),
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
 * Tìm kiếm danh sách hội viên có phân trang và đăng ký khóa học gần nhất.
 */
export { list } from './member-list.service.js';

/**
 * Xem chi tiết hội viên và các đăng ký khóa học (Màn S22 - Task S1-32).
 * @param {number} id
 * @returns {Promise<object>}
 */
export const getById = async (id) => {
  const defaultRole = await getDefaultMemberRole();

  const member = await prisma.user.findFirst({
    where: {
      id,
      roleId: defaultRole.id,
    },
    include: USER_WITH_ROLE,
  });

  if (!member) {
    throw ApiError.notFound('Không tìm thấy hội viên');
  }

  const enrollments = await prisma.classEnrollment.findMany({
    where: { memberId: id },
    include: { gymClass: { select: { id: true, name: true, description: true } } },
    orderBy: { enrolledAt: 'desc' },
  });

  return { ...toPublicUser(member), courseEnrollments: enrollments };
};

/**
 * Cập nhật thông tin hội viên (nhân viên thực hiện).
 * @param {number} id
 * @param {{ fullName?: string, email?: string, phone?: string }} data
 * @param {{ id: number }} actor
 * @returns {Promise<object>}
 */
export const update = async (id, data, actor) => {
  const oldMember = await getById(id);

  await ensureUniqueContacts(data, id);

  const { email, ...fields } = data;
  const emailChanged = email !== undefined && email !== oldMember.email;
  const member = await prisma.user.update({
    where: { id },
    data: { ...fields, ...(emailChanged && verifiedEmailChange(email, new Date())) },
    include: USER_WITH_ROLE,
  });

  const publicMember = toPublicUser(member);

  recordAudit({
    userId: actor.id,
    action: AUDIT_ACTIONS.UPDATE,
    entity: ENTITIES.USER,
    entityId: id,
    meta: {
      oldValue: oldMember,
      newValue: publicMember,
    },
  });

  return publicMember;
};
