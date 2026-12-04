import { ensureUniqueContacts } from '../../common/utils/account-contacts.js';
import { Enums, prisma } from '../../config/db.js';
import { AUDIT_ACTIONS, ENTITIES } from '../../constants/index.js';
import { USER_WITH_ROLE, toPublicUser } from '../user/user.mapper.js';

/** Lấy hồ sơ của tài khoản đã xác thực. */
export const getOwn = async (actor) => {
  const { _count, ...user } = await prisma.user.findUniqueOrThrow({
    where: { id: actor.id },
    include: {
      ...USER_WITH_ROLE,
      _count: {
        select: {
          classEnrollments: { where: { status: Enums.EnrollmentStatus.BOOKED } },
        },
      },
    },
  });
  return {
    ...toPublicUser(user),
    registeredCourseCount: _count.classEnrollments,
  };
};

/**
 * Cập nhật hồ sơ cá nhân chính chủ (Màn S20 - Task S1-31) và ghi audit giá trị cũ/mới.
 * @param {{ id: number }} actor
 * @param {{ fullName?: string, email?: string, phone?: string|null }} data
 * @returns {Promise<object>}
 */
export const updateOwn = async (actor, data) => {
  const updated = await prisma.$transaction(async (tx) => {
    await ensureUniqueContacts(data, actor.id, tx);
    const before = await tx.user.findUniqueOrThrow({
      where: { id: actor.id },
      select: { fullName: true, email: true, phone: true },
    });
    const after = await tx.user.update({
      where: { id: actor.id },
      data,
      include: USER_WITH_ROLE,
    });
    await tx.auditLog.create({
      data: {
        userId: actor.id,
        action: AUDIT_ACTIONS.UPDATE,
        entity: ENTITIES.USER,
        entityId: String(actor.id),
        meta: {
          before,
          after: { fullName: after.fullName, email: after.email, phone: after.phone },
        },
      },
    });
    return after;
  });

  return toPublicUser(updated);
};
