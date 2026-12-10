import { PERMISSIONS as P } from '@scms/shared';
import { CLASS_STATUS, SESSION_STATUS } from '@/constants/schedule';

/** Người có quyền ghi chỉ mở điểm danh cho buổi mình phụ trách. */
export const canAttendSession = (session, can, userId) =>
  can(P.ATTENDANCE_MANAGE) ||
  (can(P.ATTENDANCE_RECORD) && (session.coachId ?? session.gymClass.coachId) === userId);

/** Phản ánh hạn từ dữ liệu của máy chủ để biết khi nào có thể ghi hoặc yêu cầu mở lại. */
export function attendanceAccess(session, now) {
  if (
    session.status === SESSION_STATUS.CANCELLED ||
    session.gymClass.status === CLASS_STATUS.CANCELLED
  )
    return { message: 'Buổi học đã hủy.' };
  if (new Date(session.startAt).getTime() > now)
    return { message: 'Có thể điểm danh khi buổi học bắt đầu.' };
  if (
    new Date(session.endAt).getTime() <= now &&
    !(new Date(session.attendanceUnlockedUntil).getTime() > now)
  )
    return { message: 'Buổi học đã kết thúc. Quản lý có thể mở hạn sửa.', locked: true };
  return { editable: true };
}

/** Chỉ gửi kết quả được thay đổi để giữ nguyên các mục chưa ghi và hạn chế ghi đè đồng thời. */
export const attendanceEntries = (roster, recorded, changes) =>
  roster.flatMap(({ member: { id } }) => {
    const status = changes[id];
    return status && status !== recorded[id] ? [{ memberId: id, status }] : [];
  });
