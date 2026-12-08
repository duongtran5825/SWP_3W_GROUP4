import { ENROLLMENT_STATUS } from '@/constants/classes';

/**
 * Tổng hợp số khóa học đã đăng ký của người dùng hiện tại (Task S1-45).
 * Ưu tiên activeCourseCount do máy chủ trả về trên hồ sơ; nếu chưa có thì tính từ danh sách lớp.
 */
export const resolveProfileCourseSummary = (profile, classes = []) => {
  const list = Array.isArray(classes) ? classes : [];
  const enrolledClasses = list.filter(
    (item) => item?.enrollment?.status === ENROLLMENT_STATUS.BOOKED,
  );
  const pendingClasses = list.filter(
    (item) => item?.enrollment?.status === ENROLLMENT_STATUS.PENDING_PAYMENT,
  );
  const enrolledCount =
    typeof profile?.activeCourseCount === 'number'
      ? profile.activeCourseCount
      : enrolledClasses.length;

  return {
    enrolledCount,
    pendingCount: pendingClasses.length,
    enrolledClasses,
    pendingClasses,
  };
};
