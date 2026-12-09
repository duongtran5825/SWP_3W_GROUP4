import { ensureUniqueContacts } from '../../common/utils/account-contacts.js';
import { Enums, prisma } from '../../config/db.js';
import { AUDIT_ACTIONS, ENTITIES } from '../../constants/index.js';
import { lockEmailAccount } from '../auth/email-token.service.js';
import {
  deliverEmailChange,
  getPendingEmail,
  prepareEmailChange,
} from '../auth/email-verification.service.js';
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
    pendingEmail: await getPendingEmail(actor.id),
    registeredCourseCount: _count.classEnrollments,
  };
};

/**
 * Cập nhật hồ sơ cá nhân chính chủ (Màn S20 - Task S1-31) và ghi audit giá trị cũ/mới.
 * @param {{ id: number }} actor
 * @param {{ fullName?: string, email?: string, phone?: string|null }} data
 * @returns {Promise<object>}
 */
export const updateOwn = async (actor, { email, ...fields }) => {
  const { after, request } = await prisma.$transaction(async (tx) => {
    await lockEmailAccount(tx, actor.id);
    await ensureUniqueContacts({ ...fields, email }, actor.id, tx);
    const before = await tx.user.findUniqueOrThrow({
      where: { id: actor.id },
      select: { fullName: true, email: true, phone: true },
    });
    const changingEmail = email !== undefined && email !== before.email?.toLowerCase();
    const request = changingEmail ? await prepareEmailChange(tx, actor.id, email) : null;
    if (email !== undefined && !changingEmail) {
      await tx.emailVerificationToken.deleteMany({
        where: { userId: actor.id, purpose: Enums.EmailTokenPurpose.CHANGE_EMAIL, usedAt: null },
      });
    }
    const after = await tx.user.update({
      where: { id: actor.id },
      data: fields,
      select: { id: true, fullName: true, email: true, phone: true },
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
          ...(changingEmail && { emailChangeRequested: email }),
        },
      },
    });
    return { after, request };
  });

  const emailChangeDeliveryFailed = request ? !(await deliverEmailChange(after, request)) : false;
  return { ...(await getOwn(actor)), emailChangeDeliveryFailed };
};
