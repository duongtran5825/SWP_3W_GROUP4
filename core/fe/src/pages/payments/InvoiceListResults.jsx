import {
  ClockCircleOutlined,
  DollarOutlined,
  EyeOutlined,
  FileSearchOutlined,
} from '@ant-design/icons';
import { Alert, Button, Empty, Flex, Table, Typography } from 'antd';
import { generatePath, Link } from 'react-router';
import { ROUTES, TABLE } from '@/constants';
import { formatCurrency, formatDateTime } from '@/utils/format';
import { canCollectCash } from '@/utils/invoice';
import { invoiceLabel } from './invoiceDetails';
import { InvoiceMobileCards } from './InvoiceMobileCards';
import InvoiceStatusTag from './InvoiceStatusTag';

const BASE_COLUMNS = [
  {
    title: 'Mã hóa đơn',
    dataIndex: 'code',
    key: 'code',
    render: (code, { id }) => (
      <Link
        to={generatePath(ROUTES.INVOICE_DETAIL, { invoiceId: id })}
        style={{ fontWeight: 600, color: 'var(--scms-blue)' }}
      >
        {code}
      </Link>
    ),
  },
  {
    title: 'Khóa học / Giao dịch',
    key: 'label',
    render: (_, invoice) => (
      <Typography.Text style={{ color: 'var(--scms-text)', fontSize: 13.5 }}>
        {invoiceLabel(invoice)}
      </Typography.Text>
    ),
  },
  {
    title: 'Tổng tiền',
    dataIndex: 'amount',
    key: 'amount',
    align: 'right',
    render: (amount, { currency }) => (
      <Typography.Text strong style={{ color: 'var(--scms-text)' }}>
        {formatCurrency(amount, currency)}
      </Typography.Text>
    ),
  },
  {
    title: 'Trạng thái',
    dataIndex: 'status',
    key: 'status',
    render: (status) => <InvoiceStatusTag status={status} />,
  },
  {
    title: 'Ngày tạo',
    dataIndex: 'createdAt',
    key: 'date',
    render: (value) => (
      <Flex align="center" gap={6} style={{ color: 'var(--scms-muted)', fontSize: 13 }}>
        <ClockCircleOutlined style={{ color: 'var(--scms-subtle)' }} />
        <span>{formatDateTime(value) || '—'}</span>
      </Flex>
    ),
  },
];

const MEMBER_COLUMN = {
  title: 'Hội viên',
  dataIndex: ['user', 'fullName'],
  key: 'member',
  render: (name) => (
    <Typography.Text strong style={{ color: 'var(--scms-text)', fontSize: 13.5 }}>
      {name ?? '—'}
    </Typography.Text>
  ),
};

function InvoiceEmptyState({ canReadAll }) {
  return (
    <Empty
      className="scms-invoice-empty"
      image={<FileSearchOutlined />}
      description={canReadAll ? 'Chưa có hóa đơn phù hợp' : 'Bạn chưa có hóa đơn nào'}
    >
      {!canReadAll && (
        <Typography.Text type="secondary">
          Hóa đơn sẽ xuất hiện tại đây sau khi bạn đăng ký dịch vụ.
        </Typography.Text>
      )}
    </Empty>
  );
}

const getActionColumn = ({ canRecordCash, onCollectCash }) => ({
  title: 'Thao tác',
  key: 'actions',
  render: (_, invoice) => (
    <div className="scms-invoice-actions" style={{ display: 'flex', gap: 6 }}>
      {canCollectCash({ invoice, canRecordCash }) && (
        <Button
          size="small"
          type="primary"
          icon={<DollarOutlined />}
          onClick={() => onCollectCash?.(invoice)}
          style={{
            borderRadius: 8,
            fontWeight: 600,
            background: 'var(--scms-success-action)',
            borderColor: 'var(--scms-success-action)',
          }}
        >
          Thu tiền
        </Button>
      )}
      <Link to={generatePath(ROUTES.INVOICE_DETAIL, { invoiceId: invoice.id })}>
        <Button
          size="small"
          className="scms-invoice-action-btn"
          icon={<EyeOutlined />}
          style={{
            borderRadius: 8,
            fontWeight: 600,
          }}
        >
          Chi tiết
        </Button>
      </Link>
    </div>
  ),
});

/** Hiện lỗi có thể thử lại; desktop dùng bảng, mobile dùng thẻ tóm tắt. */
export function InvoiceListResults({
  query,
  canReadAll,
  canRecordCash = false,
  params,
  onPage,
  onRetry,
  onCollectCash,
}) {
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
  const actionColumn = getActionColumn({ canRecordCash, onCollectCash });
  const columns = canReadAll
    ? [MEMBER_COLUMN, ...BASE_COLUMNS, actionColumn]
    : [...BASE_COLUMNS, actionColumn];

  return (
    <>
      <div className="scms-responsive-table__desktop">
        <Table
          rowKey="id"
          columns={columns}
          dataSource={items}
          loading={query.isFetching}
          scroll={items.length ? { x: 'max-content' } : undefined}
          bordered
          size="small"
          className="scms-invoice-table"
          locale={{ emptyText: <InvoiceEmptyState canReadAll={canReadAll} /> }}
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
        canRecordCash={canRecordCash}
        params={params}
        total={total}
        loading={query.isFetching}
        onPage={onPage}
        onCollectCash={onCollectCash}
      />
    </>
  );
}
