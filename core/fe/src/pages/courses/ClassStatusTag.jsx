import { StatusTag } from '@/components/common/StatusTag';
import { CLASS_STATUS_META } from '@/constants/classes';

/** Hiển thị trạng thái bằng nhãn để có thể đọc mà không cần phân biệt màu. */
export function ClassStatusTag({ status, statuses = CLASS_STATUS_META }) {
  return <StatusTag value={statuses[status] ? status : 'Chưa xác định'} meta={statuses} />;
}
