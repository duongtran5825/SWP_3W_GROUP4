import { Tag } from 'antd';
import { INVOICE_STATUS_META } from '@/constants';

/** Hiển thị trạng thái từ hóa đơn, giữ mã gốc nếu máy chủ có trạng thái mới. */
export default function InvoiceStatusTag({ status }) {
  const meta = INVOICE_STATUS_META[status];
  return <Tag color={meta?.color}>{meta?.label ?? status ?? '—'}</Tag>;
}
