import { Tag } from 'antd';
import { INVOICE_STATUS_META } from '@/constants';

/** Hiển thị trạng thái từ hóa đơn, giữ mã gốc nếu máy chủ có trạng thái mới. */
export default function InvoiceStatusTag({ status }) {
  const meta = INVOICE_STATUS_META[status];
  const isPaid = status === 'PAID';
  const isPending = status === 'PENDING';

  const style = {
    margin: 0,
    borderRadius: 12,
    fontWeight: 500,
    ...(isPaid && {
      background: 'var(--scms-success-soft)',
      color: 'var(--scms-success)',
      border: '1px solid var(--scms-success)',
    }),
    ...(isPending && {
      background: 'var(--scms-warning-soft)',
      color: 'var(--scms-warning)',
      border: '1px solid var(--scms-warning)',
    }),
    ...(!isPaid &&
      !isPending && {
        background: 'var(--scms-surface-soft)',
        color: 'var(--scms-muted)',
        border: '1px solid var(--scms-border)',
      }),
  };

  return <Tag style={style}>{meta?.label ?? status ?? '—'}</Tag>;
}
