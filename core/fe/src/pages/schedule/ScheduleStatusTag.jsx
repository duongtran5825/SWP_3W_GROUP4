import { StatusTag } from '@/components/common/StatusTag';
import { ATTENDANCE_STATUS, ATTENDANCE_STATUS_META } from '@/constants/attendance';
import { ENROLLMENT_STATUS_META, SESSION_STATUS_META } from '@/constants/classes';
import { SESSION_STATUS } from '@/constants/schedule';

const STATUS_META = Object.freeze({
  ...SESSION_STATUS_META,
  ...ENROLLMENT_STATUS_META,
  ...ATTENDANCE_STATUS_META,
  [ATTENDANCE_STATUS.EXCUSED]: { ...ATTENDANCE_STATUS_META.EXCUSED, color: 'gold' },
  [SESSION_STATUS.SCHEDULED]: { label: 'Theo lịch', color: 'blue' },
  [SESSION_STATUS.COMPLETED]: { label: 'Đã hoàn thành', color: 'default' },
});

/** Thống nhất nhãn buổi học, đăng ký và điểm danh giữa thẻ lịch và chi tiết buổi. */
export function ScheduleStatusTag({ status, endAt }) {
  const effective =
    status === SESSION_STATUS.SCHEDULED && endAt && new Date(endAt) <= new Date()
      ? SESSION_STATUS.COMPLETED
      : status;
  return <StatusTag value={effective} meta={STATUS_META} />;
}
