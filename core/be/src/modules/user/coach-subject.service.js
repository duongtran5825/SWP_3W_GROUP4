import { PERMISSIONS } from '@scms/shared';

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
