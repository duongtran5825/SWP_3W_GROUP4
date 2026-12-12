import { ENROLLMENT_STATUS, WAITLIST_STATUS } from '@/constants/classes';

function isUserEligible(allowed, booked, memberId) {
  return allowed && !booked && !memberId;
}

function isWaitlistMember(status) {
  return status === WAITLIST_STATUS.WAITING || status === WAITLIST_STATUS.OFFERED;
}

function getSeatsRemaining(item) {
  if (typeof item.seatsRemaining === 'number') return item.seatsRemaining;
  if (typeof item.seatsLeft === 'number') return item.seatsLeft;
  return 0;
}

/** Giữ đúng phạm vi đăng ký chờ của hội viên, dựa trên điều kiện server trả. */
export const getWaitlistAction = ({ item, allowed, booked, memberId }) => {
  if (!isUserEligible(allowed, booked, memberId)) return null;
  if (item.enrollment?.status === ENROLLMENT_STATUS.PENDING_PAYMENT) return null;

  if (isWaitlistMember(item.waitlist?.status)) return 'leave';
  if (getSeatsRemaining(item) <= 0 && item.canJoinWaitlist) return 'join';

  return null;
};

/** Chỉ thay nút đăng ký bị vô hiệu bằng thao tác chờ khi thao tác đó thực sự dùng được. */
export const shouldShowEnrollmentAction = (context) => {
  const { item, allowed, booked } = context;
  if (!allowed || booked) return false;
  if (item.enrollment?.status === ENROLLMENT_STATUS.PENDING_PAYMENT) return true;
  return Boolean(item.canEnroll || !getWaitlistAction(context) || !item.canJoinWaitlist);
};

/** Chỉ bỏ lời giải thích trùng khi đã có thao tác chờ hợp lệ hoặc đăng ký được ngay. */
export const shouldHideEnrollmentReason = (context) => {
  if (context.item.canEnroll) return true;
  return Boolean(getWaitlistAction(context) && context.item.canJoinWaitlist);
};
