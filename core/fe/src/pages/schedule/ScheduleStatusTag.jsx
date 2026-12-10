import { StatusTag } from '@/components/common/StatusTag';
import { ENROLLMENT_STATUS_META, SESSION_STATUS_META } from '@/constants/classes';
import { SESSION_STATUS } from '@/constants/schedule';

const STATUS_META = Object.freeze({
  ...SESSION_STATUS_META,
  ...ENROLLMENT_STATUS_META,
  [SESSION_STATUS.SCHEDULED]: { label: 'Theo lịch', color: 'blue' },
  [SESSION_STATUS.COMPLETED]: { label: 'Đã hoàn thành', color: 'default' },
});

/** Hiển thị trạng thái buổi học hoặc đăng ký bằng StatusTag chuẩn DESIGN.md. */
export function ScheduleStatusTag({ status, endAt }) {
  const effective =
    status === SESSION_STATUS.SCHEDULED && endAt && new Date(endAt) <= new Date()
      ? SESSION_STATUS.COMPLETED
      : status;
  return <StatusTag value={effective} meta={STATUS_META} />;
}
