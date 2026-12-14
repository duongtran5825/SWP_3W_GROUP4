import { PERMISSIONS } from '@scms/shared';
import { ApiError } from '../../common/errors/api-error.js';
import {
  withScheduleTransaction,
  writeScheduleAudit,
} from '../../common/utils/schedule-transaction.js';
import { Enums, prisma } from '../../config/db.js';
import { AUDIT_ACTIONS } from '../../constants/index.js';

const TEACHING = { permission: { code: PERMISSIONS.SCHEDULE_VIEW_TEACHING } };

/** Include cho danh sách tài khoản: tài khoản có dạy được không và chuyên môn hiện tại. */
export const USER_TEACHING_INCLUDE = {
  role: {
    select: {
      id: true,
      code: true,
      name: true,
      isDefault: true,
      permissions: { where: TEACHING, select: { permissionId: true } },
    },
  },
  coachSubjects: { select: { subject: { select: { id: true, name: true } } } },
};

/** Gắn canTeach + subjects, bỏ dữ liệu quyền thô khỏi response. */
export const withTeaching = ({ role, coachSubjects, ...user }) => {
  const { permissions = [], ...publicRole } = role || {};
  return {
    ...user,
    role: publicRole,
    canTeach: Array.isArray(permissions) && permissions.length > 0,
    subjects: (coachSubjects || []).map((row) => row.subject),
  };
};

const subjectSelect = { id: true, name: true };

/** Tùy chọn bộ môn đang hoạt động dành cho người quản lý chuyên môn. */
export const listTeachingSubjects = () =>
  prisma.subject.findMany({
    where: { isActive: true },
    select: subjectSelect,
    orderBy: { name: 'asc' },
  });

async function assertNoAffectedSession(db, coachId, removed) {
  if (!removed.length) return;
  const session = await db.classSession.findFirst({
    where: {
      status: Enums.SessionStatus.SCHEDULED,
      startAt: { gt: new Date() },
      OR: [{ coachId }, { coachId: null, gymClass: { coachId } }],
      gymClass: { subjectId: { in: removed }, status: { not: Enums.ClassStatus.CANCELLED } },
    },
    select: { gymClass: { select: { name: true } } },
  });
  if (session) {
    throw ApiError.businessRule(
      `Đổi HLV lớp "${session.gymClass.name}" trước khi bỏ chuyên môn này`,
    );
  }
}

/** Cập nhật các bộ môn được phân công dạy và ghi audit cùng transaction. */
export const setCoachSubjects = (coachId, subjectIds, actor) =>
  withScheduleTransaction(async (db) => {
    const coach = await db.user.findUnique({
      where: { id: coachId },
      include: USER_TEACHING_INCLUDE,
    });
    if (!coach) throw ApiError.notFound('Không tìm thấy tài khoản');
    const { canTeach, subjects } = withTeaching(coach);
    if (!canTeach) throw ApiError.businessRule('Tài khoản chưa có quyền xem lịch dạy');

    const previous = subjects.map(({ id }) => id);
    const added = subjectIds.filter((id) => !previous.includes(id));
    const removed = previous.filter((id) => !subjectIds.includes(id));
    const count = await db.subject.count({ where: { id: { in: added }, isActive: true } });
    if (count !== added.length) {
      throw ApiError.businessRule('Có bộ môn không tồn tại hoặc đã ngừng hoạt động');
    }
    await assertNoAffectedSession(db, coachId, removed);
    if (removed.length) {
      await db.coachSubject.deleteMany({ where: { coachId, subjectId: { in: removed } } });
    }
    if (added.length) {
      await db.coachSubject.createMany({
        data: added.map((subjectId) => ({ coachId, subjectId })),
      });
    }
    if (removed.length || added.length) {
      await writeScheduleAudit(db, actor, {
        action: AUDIT_ACTIONS.UPDATE,
        entity: 'CoachSubject',
        entityId: coachId,
        meta: { previous, subjectIds },
      });
    }
    return db.subject.findMany({ where: { id: { in: subjectIds } }, select: subjectSelect });
  });
