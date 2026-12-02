import { Card, Empty, Table } from 'antd';
import { PAYMENT_PROVIDER_LABELS } from '@/constants';
import { formatCurrency, formatDateTime } from '@/utils/format';

const getColumns = (currency) => [
  { title: 'Thời điểm', dataIndex: 'paidAt', render: (value) => formatDateTime(value) || '—' },
  {
    title: 'Phương thức',
    dataIndex: 'provider',
    render: (provider) => PAYMENT_PROVIDER_LABELS[provider] ?? provider,
  },
  { title: 'Mã tham chiếu', dataIndex: 'reference', render: (reference) => reference || '—' },
  { title: 'Người thu', dataIndex: ['actor', 'fullName'], render: (name) => name ?? 'Hệ thống' },
  {
    title: 'Số tiền thực nhận',
    dataIndex: 'receivedAmount',
    align: 'right',
    render: (amount) => formatCurrency(amount, currency),
  },
];

/** Liệt kê từng lần thanh toán gắn với hóa đơn. */
export default function InvoicePaymentHistory({ payments, currency }) {
  return (
    <Card title="Lịch sử thanh toán">
      <Table
        rowKey="id"
        columns={getColumns(currency)}
        dataSource={payments}
        pagination={false}
        scroll={{ x: 'max-content' }}
        locale={{
          emptyText: (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có thanh toán" />
          ),
        }}
      />
    </Card>
  );
}
