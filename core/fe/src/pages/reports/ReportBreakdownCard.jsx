import { Card, Empty, Table } from 'antd';
import { formatCurrency } from '@/utils/format';

const columns = [
  {
    title: 'Nhóm / Hạng mục',
    key: 'label',
    render: (_, row) => row.label || row.name || row.subjectName || row.provider || '—',
  },
  {
    title: 'Số giao dịch',
    dataIndex: 'count',
    align: 'right',
    width: 130,
    render: (value) => value ?? '—',
  },
  {
    title: 'Doanh thu thuần',
    key: 'amount',
    align: 'right',
    width: 160,
    render: (_, row) => formatCurrency(row.net ?? row.amount ?? row.received ?? 0),
  },
];

/** Hiển thị cơ cấu doanh thu khi backend trả về dữ liệu phân nhóm. */
export function ReportBreakdownCard({ breakdown, loading }) {
  return (
    <Card title="Cơ cấu doanh thu" loading={loading}>
      {breakdown.length === 0 ? (
        <Empty description="Chưa có dữ liệu phân nhóm cơ cấu doanh thu" />
      ) : (
        <Table
          size="small"
          rowKey={(row, idx) => String(row.id ?? row.key ?? row.label ?? row.name ?? idx)}
          columns={columns}
          dataSource={breakdown}
          pagination={false}
        />
      )}
    </Card>
  );
}
