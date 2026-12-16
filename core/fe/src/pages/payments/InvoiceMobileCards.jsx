import { DollarOutlined } from '@ant-design/icons';
import { Button, Card, Empty, Pagination, Spin, Typography } from 'antd';
import { generatePath, Link } from 'react-router';
import { ROUTES } from '@/constants';
import { formatCurrency, formatDateTime } from '@/utils/format';
import { canCollectCash } from '@/utils/invoice';
import { invoiceLabel } from './invoiceDetails';
import InvoiceStatusTag from './InvoiceStatusTag';

/** Thẻ hóa đơn cho màn hình nhỏ, giữ trạng thái và nút thu tiền mặt nếu hợp lệ. */
export function InvoiceMobileCards({
  items,
  canReadAll,
  canRecordCash = false,
  params,
  total,
  onPage,
  loading,
  onCollectCash,
}) {
  return (
    <div className="scms-mobile-records">
      {items.length ? (
        items.map((invoice) => (
          <Card key={invoice.id} size="small" className="scms-mobile-record">
            <div className="scms-mobile-record__heading">
              <Link
                className="scms-mobile-record__title"
                to={generatePath(ROUTES.INVOICE_DETAIL, { invoiceId: invoice.id })}
              >
                {invoice.code}
              </Link>
              <InvoiceStatusTag status={invoice.status} />
            </div>
            <div className="scms-mobile-record__fields">
              {canReadAll && <Field label="Hội viên" value={invoice.user?.fullName} />}
              <Field label="Tổng tiền" value={formatCurrency(invoice.amount, invoice.currency)} />
              <Field label="Ngày tạo" value={formatDateTime(invoice.createdAt) || '—'} />
              <Field label="Khóa học / Giao dịch" value={invoiceLabel(invoice)} />
            </div>
            {canCollectCash({ invoice, canRecordCash }) && (
              <div style={{ marginTop: 10 }}>
                <Button
                  size="small"
                  type="primary"
                  icon={<DollarOutlined />}
                  onClick={() => onCollectCash?.(invoice)}
                >
                  Thu tiền mặt
                </Button>
              </div>
            )}
          </Card>
        ))
      ) : loading ? (
        <Spin tip="Đang tải hóa đơn…" />
      ) : (
        <Empty
          className="scms-invoice-empty"
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={canReadAll ? 'Chưa có hóa đơn phù hợp' : 'Bạn chưa có hóa đơn nào'}
        />
      )}
      <Pagination
        size="small"
        current={params.page}
        pageSize={params.pageSize}
        total={total}
        onChange={onPage}
        showSizeChanger={false}
        hideOnSinglePage
        className="scms-mobile-records__pagination"
      />
    </div>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <span className="scms-mobile-record__field-label">{label}</span>
      <Typography.Text className="scms-mobile-record__field-value">{value || '—'}</Typography.Text>
    </div>
  );
}
