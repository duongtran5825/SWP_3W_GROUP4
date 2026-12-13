import { PERMISSIONS as P } from '@scms/shared';

export const PUBLIC_REGISTRATION_PERMISSIONS = Object.freeze([
  P.DASHBOARD_VIEW,
  P.MEMBERSHIP_PLAN_READ,
  P.MEMBERSHIP_READ_OWN,
  P.MEMBERSHIP_FREEZE_SELF,
  P.COACH_PROFILE_READ,
  P.MEMBER_PROFILE_READ_OWN,
  P.MEMBER_PROFILE_UPDATE_OWN,
  P.COURSE_SUMMARY_READ_OWN,
  P.COURSE_RATING_WRITE_OWN,
  P.MEMBERSHIP_PURCHASE,
  P.CLASS_READ,
  P.CLASS_ENROLL_SELF,
  P.CLASS_CANCEL_SELF,
  P.SCHEDULE_VIEW_OWN,
  P.PAYMENT_CHECKOUT,
  P.PAYMENT_READ_OWN,
  P.INVOICE_READ_OWN,
  P.INVOICE_EXPORT_OWN,
]);

const selfServicePermissions = new Set(PUBLIC_REGISTRATION_PERMISSIONS);

/** Vai trò hội viên hệ thống chỉ được đăng ký công khai với quyền tự phục vụ. */
export const canEnablePublicRegistration = (role) =>
  Boolean(
    role?.isDefault &&
    role.isSystem &&
    role.permissions.every(({ permission }) => selfServicePermissions.has(permission.code)),
  );

/** Đồng bộ thay đổi cấu hình, quyền và lần cấp vai trò cho tài khoản mới. */
export const lockRegistrationRole = (db, id) =>
  db.$queryRaw`SELECT id FROM roles WHERE id = ${id} FOR UPDATE`;
