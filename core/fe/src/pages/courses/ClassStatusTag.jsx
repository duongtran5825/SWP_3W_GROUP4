import { Tag } from 'antd';
import { CLASS_STATUS_META } from '@/constants/classes';

/** Hiển thị trạng thái bằng nhãn để có thể đọc mà không cần phân biệt màu. */
export function ClassStatusTag({ status, statuses = CLASS_STATUS_META }) {
  const meta = statuses[status];
  return <Tag color={meta?.color}>{meta?.label ?? 'Chưa xác định'}</Tag>;
}
