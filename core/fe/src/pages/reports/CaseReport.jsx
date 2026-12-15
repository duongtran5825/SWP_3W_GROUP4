import { useState } from 'react';
import { Button, Card, Table, Tag } from 'antd';
import { formatDateTime, formatCurrency } from '@/utils/format';
import { useResource } from '@/pages/operations/operations';
import { ClassQueryState } from '@/pages/courses/ClassQueryState';

const reasons = {
  SCHEDULE_CONFLICT: 'Trùng lịch',
  NO_MATCH: 'Chưa khớp hóa đơn',
  UNDERPAID: 'Thiếu tiền',
  OVERPAID: 'Thừa tiền',
  LATE: 'Quá hạn',
  DUPLICATE_TRANSFER: 'Chuyển trùng',
  MEMBER_CLAIM: 'Hội viên báo đã chuyển',
};
const statuses = {
  OPEN: 'Đang mở',
  WAITING_MEMBER: 'Chờ hội viên',
  WAITING_TOPUP: 'Chờ nộp thêm',
  REFUND_PENDING: 'Chờ hoàn tiền',
};
const columns = [
  { title: 'Ngày tạo', dataIndex: 'createdAt', render: formatDateTime },
  { title: 'Hóa đơn', render: (_, row) => row.invoice?.code ?? '—' },
  { title: 'Hội viên', render: (_, row) => row.member?.fullName ?? '—' },
  {
    title: 'Số tiền hóa đơn',
    render: (_, row) => (row.invoice ? formatCurrency(row.invoice.amount) : '—'),
  },
  { title: 'Lý do', dataIndex: 'reason', render: (value) => reasons[value] ?? value },
  {
    title: 'Trạng thái',
    render: (_, row) => (
      <Tag color={row.overdue ? 'orange' : 'blue'}>{statuses[row.status] ?? row.status}</Tag>
    ),
  },
];

/** Hàng chờ đối soát theo quyền, chỉ xem dữ liệu. */
export function CaseReport() {
  const [page, setPage] = useState(1);
  const query = useResource('/reconciliations', { page });
  return (
    <Card
      title="Phiếu đang chờ đối soát"
      extra={
        <Button loading={query.isFetching} onClick={() => query.refetch()}>
          Làm mới
        </Button>
      }
    >
      <ClassQueryState query={query}>
        <Table
          rowKey="id"
          columns={columns}
          scroll={{ x: 800 }}
          dataSource={query.data?.data}
          pagination={{
            current: page,
            total: query.data?.meta.total,
            pageSize: query.data?.meta.pageSize,
            onChange: setPage,
            showSizeChanger: false,
          }}
        />
      </ClassQueryState>
    </Card>
  );
}
