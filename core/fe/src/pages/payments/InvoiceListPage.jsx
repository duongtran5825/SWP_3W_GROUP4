import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Alert, Button, Card, Empty, Flex, Input, Select, Table, Typography } from 'antd';
import { generatePath, Link } from 'react-router';
import { PERMISSIONS } from '@scms/shared';
import { INVOICE_STATUS_META, QUERY_KEYS, ROUTES, TABLE } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { usePermission } from '@/hooks/usePermission';
import { listInvoices } from '@/services/payment.service';
import { formatCurrency, formatDateTime } from '@/utils/format';
import { invoiceLabel } from './invoiceDetails';
import InvoiceStatusTag from './InvoiceStatusTag';
import './invoices.css';

const SEARCH_MAX_LENGTH = 100;
const STATUS_OPTIONS = Object.entries(INVOICE_STATUS_META).map(([value, { label }]) => ({
  label,
  value,
}));

const INVOICE_COLUMNS = [
  {
    title: 'Mã hóa đơn',
    dataIndex: 'code',
    render: (code, { id }) => (
      <Link to={generatePath(ROUTES.INVOICE_DETAIL, { invoiceId: id })}>{code}</Link>
    ),
  },
  {
    title: 'Khóa học / Giao dịch',
    key: 'invoiceLabel',
    render: (_, invoice) => invoiceLabel(invoice),
  },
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

/** Danh sách lấy theo phạm vi hóa đơn của người đang đăng nhập. */
export default function InvoiceListPage() {
  const { user } = useAuth();
  const { can } = usePermission();
  const canReadAll = can(PERMISSIONS.INVOICE_READ_ALL);
  const [params, setParams] = useState({
    page: TABLE.DEFAULT_PAGE,
    pageSize: TABLE.DEFAULT_PAGE_SIZE,
  });
  const query = useQuery({
    queryKey: [...QUERY_KEYS.INVOICES, 'list', user?.id, canReadAll, params],
    queryFn: ({ signal }) => listInvoices(params, { own: !canReadAll, signal }),
  });
  const filter = (values) =>
    setParams((current) => ({ ...current, ...values, page: TABLE.DEFAULT_PAGE }));

  return (
    <div className="scms-invoice-page">
      <header className="scms-page-header">
        <Typography.Title level={2}>{canReadAll ? 'Hóa đơn' : 'Hóa đơn của tôi'}</Typography.Title>
      </header>
      <Card>
        <Flex className="scms-invoice-filters" gap="small" wrap>
          <Input.Search
            aria-label="Tìm hóa đơn"
            allowClear
            maxLength={SEARCH_MAX_LENGTH}
            placeholder={canReadAll ? 'Tìm theo mã hoặc hội viên' : 'Tìm theo mã hóa đơn'}
            onSearch={(value) => filter({ search: value.trim() || undefined })}
          />
          <Select
            aria-label="Lọc theo trạng thái hóa đơn"
            allowClear
            placeholder="Tất cả trạng thái"
            options={STATUS_OPTIONS}
            onChange={(status) => filter({ status })}
          />
        </Flex>
        {query.isError ? (
          <Alert
            type="error"
            showIcon
            title="Không tải được danh sách hóa đơn"
            description={query.error.message}
            action={<Button onClick={() => query.refetch()}>Thử lại</Button>}
          />
        ) : (
          <Table
            rowKey="id"
            columns={canReadAll ? [MEMBER_COLUMN, ...INVOICE_COLUMNS] : INVOICE_COLUMNS}
            dataSource={query.data?.data}
            loading={query.isFetching}
            scroll={{ x: 'max-content' }}
            locale={{
              emptyText: (
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có hóa đơn" />
              ),
            }}
            pagination={{
              current: params.page,
              pageSize: params.pageSize,
              total: query.data?.meta?.total,
              pageSizeOptions: TABLE.PAGE_SIZE_OPTIONS,
              showSizeChanger: true,
              onChange: (page, pageSize) =>
                setParams((current) => ({ ...current, page, pageSize })),
            }}
          />
        )}
      </Card>
    </div>
  );
}
