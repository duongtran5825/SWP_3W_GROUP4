import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { VIETNAM_TIME_ZONE } from '@/constants';
import { SESSION_STATUS } from '@/constants/classes';

dayjs.extend(utc);
dayjs.extend(timezone);

const DATE_INPUT_FORMAT = 'YYYY-MM-DD';
const TIME_INPUT_FORMAT = 'HH:mm:ss';

/** Chỉ buổi đã lên lịch và chưa bắt đầu mới được đổi giờ hoặc hủy. */
export function canManageSession(session, now = Date.now()) {
  if (!session || session.status !== SESSION_STATUS.SCHEDULED) return false;
  const startAt = dayjs(session.startAt);
  return startAt.isValid() && startAt.valueOf() > now;
}

/** Chuyển buổi học hiện tại sang giá trị mặc định cho form đổi giờ theo giờ Việt Nam. */
export function getSessionFormValues(session) {
  if (!session?.startAt || !session?.endAt) return {};
  const start = dayjs(session.startAt).tz(VIETNAM_TIME_ZONE);
  const end = dayjs(session.endAt).tz(VIETNAM_TIME_ZONE);
  return { sessionDate: start, startTime: start, endTime: end };
}

/** Ghép ngày và giờ mới thành chuỗi ISO có múi giờ +07:00 khớp schema backend. */
export function buildSessionReschedulePayload({ sessionDate, startTime, endTime }) {
  const datePart = sessionDate.format(DATE_INPUT_FORMAT);
  const startAt = dayjs
    .tz(`${datePart}T${startTime.format(TIME_INPUT_FORMAT)}`, VIETNAM_TIME_ZONE)
    .format();
  const endAt = dayjs
    .tz(`${datePart}T${endTime.format(TIME_INPUT_FORMAT)}`, VIETNAM_TIME_ZONE)
    .format();
  return { startAt, endAt };
}

/** Kiểm tra khung giờ mới có trùng hoàn toàn với khung giờ hiện tại của buổi hay không. */
export function isSameSessionSlot(session, payload) {
  if (!session?.startAt || !session?.endAt || !payload?.startAt || !payload?.endAt) return false;
  return (
    dayjs(session.startAt).valueOf() === dayjs(payload.startAt).valueOf() &&
    dayjs(session.endAt).valueOf() === dayjs(payload.endAt).valueOf()
  );
}

/** Trích xuất danh sách học viên trùng lịch từ lỗi 409 của API kiểm tra/đổi giờ. */
export function extractScheduleConflicts(error) {
  const conflicts = error?.details?.conflicts;
  return Array.isArray(conflicts) ? conflicts : [];
}
