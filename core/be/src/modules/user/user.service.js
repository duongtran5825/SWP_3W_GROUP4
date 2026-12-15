import { buildPageMeta, toPrismaPage } from '../../common/utils/pagination.js';
import { ensureUniqueContacts } from '../../common/utils/account-contacts.js';
import { ApiError } from '../../common/errors/api-error.js';
import { recordAudit } from '../../common/utils/audit.js';
import { hashPassword } from '../../common/utils/password.js';
import {
  withScheduleTransaction,
  writeScheduleAudit,
} from '../../common/utils/schedule-transaction.js';
import { Enums, prisma } from '../../config/db.js';
import { AUDIT_ACTIONS, ENTITIES } from '../../constants/index.js';
import { USER_TEACHING_INCLUDE, withTeaching } from './coach-subject.service.js';
import { cancelBookingsForLock } from './user-booking-lock.service.js';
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
  const [items, counts, members] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      include: USER_TEACHING_INCLUDE,
      orderBy: { id: 'desc' },
      ...toPrismaPage(query),
    }),
    prisma.user.groupBy({ by: ['status'], where, _count: true }),
    prisma.user.count({ where: { ...where, role: { isDefault: true } } }),
  ]);
  const total = counts.reduce((sum, row) => sum + row._count, 0);
  const byStatus = Object.fromEntries(counts.map((row) => [row.status, row._count]));
  return {
    items: items.map((item) => withTeaching(toPublicUser(item))),
    meta: { ...buildPageMeta({ ...query, total }), stats: { byStatus, members } },
  };
};

/**
 * Khoá / mở khoá tài khoản; kiểm tra và huỷ booking tương lai khi khoá (BR-1.15).
 * @param {number} id
 * @param {string} status
 * @param {{ id: number }} actor
 * @param {boolean} [confirmed]
 */
export const updateStatus = async (id, status, actor, confirmed = false) => {
  if (id === actor.id && status === Enums.UserStatus.INACTIVE) {
    throw ApiError.businessRule('Không thể tự khóa tài khoản đang đăng nhập');
  }

  const before = await prisma.user.findUnique({ where: { id }, select: { status: true } });
  if (!before) throw ApiError.notFound('Không tìm thấy tài khoản');
  if (before.status === status) {
    const unchanged = await prisma.user.findUnique({ where: { id }, include: USER_WITH_ROLE });
    return toPublicUser(unchanged);
  }

  const user = await withScheduleTransaction(async (db) => {
    if (status === Enums.UserStatus.INACTIVE) {
      await cancelBookingsForLock(db, id, actor, confirmed);
    }
    const updated = await db.user.update({
      where: { id },
      data: { status, tokenVersion: { increment: 1 } },
      include: USER_WITH_ROLE,
    });
    await writeScheduleAudit(db, actor, {
      action: AUDIT_ACTIONS.CHANGE_STATUS,
      entity: ENTITIES.USER,
      entityId: id,
      meta: { from: before.status, to: status },
    });
    return updated;
  });
  return toPublicUser(user);
};

/**
 * @param {number} id
 * @param {number} roleId
 * @param {{ id: number }} actor
 */
export const assignRole = async (id, roleId, actor) => {
  const before = await prisma.user.findUnique({ where: { id }, select: { roleId: true } });
  if (!before) throw ApiError.notFound('Không tìm thấy tài khoản');

  const role = await prisma.role.findUnique({ where: { id: roleId }, select: { id: true } });
  if (!role) throw ApiError.notFound('Không tìm thấy vai trò');
  if (before.roleId === roleId) {
    const unchanged = await prisma.user.findUnique({ where: { id }, include: USER_WITH_ROLE });
    return toPublicUser(unchanged);
  }

  const user = await prisma.user.update({
    where: { id },
    data: { roleId, tokenVersion: { increment: 1 } },
    include: USER_WITH_ROLE,
  });
  recordAudit({
    userId: actor.id,
    action: AUDIT_ACTIONS.ASSIGN_ROLE,
    entity: ENTITIES.USER,
    entityId: id,
    meta: { fromRoleId: before.roleId, toRoleId: roleId },
  });
  return toPublicUser(user);
};

/** Xác minh email thủ công sau khi nhân viên kiểm tra danh tính hội viên. */
export const verifyEmail = async (id, actor) => {
  const verified = await prisma.$transaction(async (tx) => {
    const before = await tx.user.findUnique({ where: { id }, select: { email: true } });
    if (!before) throw ApiError.notFound('Không tìm thấy tài khoản');
    if (!before.email) throw ApiError.businessRule('Tài khoản chưa có email để xác minh');

    const verifiedAt = new Date();
    const changed = await tx.user.updateMany({
      where: { id, email: before.email, emailVerifiedAt: null },
      data: { emailVerifiedAt: verifiedAt },
    });
    const user = await tx.user.findUnique({ where: { id }, include: USER_WITH_ROLE });
    if (!user || user.email !== before.email)
      throw ApiError.conflict('Email đã thay đổi; hãy tải lại hồ sơ trước khi xác minh');
    if (!user.emailVerifiedAt) throw ApiError.conflict('Không thể xác minh email lúc này');

    if (changed.count) {
      await tx.auditLog.create({
        data: {
          userId: actor.id,
          action: AUDIT_ACTIONS.UPDATE,
          entity: ENTITIES.USER,
          entityId: String(id),
          meta: { emailVerified: true, method: 'MANUAL' },
        },
      });
    }
    return user;
  });
  return toPublicUser(verified);
};
