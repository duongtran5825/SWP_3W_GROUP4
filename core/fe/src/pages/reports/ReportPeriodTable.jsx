import { Card, Table, Tag, Typography } from 'antd';
import { formatCurrency } from '@/utils/format';
import { formatCompareChange } from '@/utils/report';

const changeColor = (value) => {
  if (value === null || value === undefined || value === 0) return 'default';
  return value > 0 ? 'green' : 'red';
};

const buildColumns = (compare) => {
  const baseColumns = [
    { title: 'Kỳ', dataIndex: 'period', width: 140 },
    {
      title: 'Tiền thu',
      dataIndex: 'received',
      align: 'right',
      width: 150,
      render: (value) => formatCurrency(value),
    },
    {
      title: 'Tiền hoàn',
      dataIndex: 'refunded',
      align: 'right',
      width: 150,
      render: (value) => formatCurrency(value),
    },
    {
      title: 'Doanh thu thuần',
      dataIndex: 'net',
      align: 'right',
      width: 160,
      render: (value) => <Typography.Text strong>{formatCurrency(value)}</Typography.Text>,
    },
  ];

  if (!compare) return baseColumns;

  return [
    ...baseColumns,
    {
      title: 'Kỳ trước',
      dataIndex: 'previousNet',
      align: 'right',
      width: 150,
      render: (value) => (value === null ? '—' : formatCurrency(value)),
    },
    {
      title: 'Thay đổi',
      dataIndex: 'changePercent',
      align: 'right',
      width: 120,
      render: (value) => <Tag color={changeColor(value)}>{formatCompareChange(value)}</Tag>,
    },
  ];
};

/** Bảng số liệu chi tiết tiền thu, tiền hoàn và doanh thu thuần theo từng kỳ (S2-52). */
export function ReportPeriodTable({ rows, compare, loading }) {
  return (
    <Card title="Chi tiết doanh thu theo kỳ" className="scms-data-card">
      <Table
        className="scms-data-table"
        rowKey="key"
        columns={buildColumns(compare)}
        dataSource={rows}
        loading={loading}
        pagination={false}
        scroll={{ x: 760 }}
        locale={{ emptyText: 'Không có phát sinh doanh thu trong khoảng thời gian đã chọn' }}
      />
    </Card>
  );
}
