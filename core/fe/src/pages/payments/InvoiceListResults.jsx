import { Alert, Button, Empty, Table } from 'antd';
import { generatePath, Link } from 'react-router';
import { ROUTES, TABLE } from '@/constants';
import { formatCurrency, formatDateTime } from '@/utils/format';
import { invoiceLabel } from './invoiceDetails';
import { InvoiceMobileCards } from './InvoiceMobileCards';
import InvoiceStatusTag from './InvoiceStatusTag';

const INVOICE_COLUMNS = [
  {
    title: 'Mã hóa đơn',
    dataIndex: 'code',
    render: (code, { id }) => (
      <Link to={generatePath(ROUTES.INVOICE_DETAIL, { invoiceId: id })}>{code}</Link>
    ),
  },
  { title: 'Khóa học / Giao dịch', render: (_, invoice) => invoiceLabel(invoice) },
  {
    title: 'Tổng tiền',
    dataIndex: 'amount',
    align: 'right',
    render: (amount, { currency }) => formatCurrency(amount, currency),
  },
  {
    title: 'Trạng thái',
    dataIndex: 'status',
    render: (status) => <InvoiceStatusTag status={status} />,
  },
  { title: 'Ngày tạo', dataIndex: 'createdAt', render: (value) => formatDateTime(value) || '—' },
];

const MEMBER_COLUMN = {
  title: 'Hội viên',
  dataIndex: ['user', 'fullName'],
  render: (name) => name ?? '—',
};

/** Hiện lỗi có thể thử lại; desktop dùng bảng, mobile dùng thẻ tóm tắt. */
export function InvoiceListResults({ query, canReadAll, params, onPage, onRetry }) {
  if (query.isError) {
    return (
      <Alert
        type="error"
        showIcon
        title="Không tải được danh sách hóa đơn"
        description={query.error.message}
        action={<Button onClick={onRetry}>Thử lại</Button>}
      />
    );
  }

  const items = query.data?.data ?? [];
  const total = query.data?.meta?.total ?? 0;
  return (
    <>
      <div className="scms-responsive-table__desktop">
        <Table
          rowKey="id"
          columns={canReadAll ? [MEMBER_COLUMN, ...INVOICE_COLUMNS] : INVOICE_COLUMNS}
          dataSource={items}
          loading={query.isFetching}
          scroll={{ x: 'max-content' }}
          locale={{
            emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có hóa đơn" />,
          }}
          pagination={{
            current: params.page,
            pageSize: params.pageSize,
            total,
            pageSizeOptions: TABLE.PAGE_SIZE_OPTIONS,
            showSizeChanger: true,
            onChange: onPage,
          }}
        />
      </div>
      <InvoiceMobileCards
        items={items}
        canReadAll={canReadAll}
        params={params}
        total={total}
        loading={query.isFetching}
        onPage={onPage}
      />
    </>
  );
}
