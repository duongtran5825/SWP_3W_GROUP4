import { Tag } from 'antd';

/**
 * Tag trạng thái từ bảng meta { [value]: { color, label } } (khai báo ở constants).
 * @param {{ value: string, meta: Record<string, { color: string, label: string }> }} props
 */
export function StatusTag({ value, meta }) {
  const item = meta[value];
  if (!item) return <Tag>{value || '—'}</Tag>;
  return <Tag color={item.color}>{item.label}</Tag>;
}
