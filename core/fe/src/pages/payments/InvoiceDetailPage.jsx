/* eslint-disable max-lines */
import { ArrowLeftOutlined, ClockCircleOutlined, DollarOutlined } from '@ant-design/icons';
import { PERMISSIONS } from '@scms/shared';
import { useQuery } from '@tanstack/react-query';
import { Alert, Button, Card, Descriptions, Empty, Flex, Typography } from 'antd';
import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import { PageLoading } from '@/components/common/PageLoading';
import {
  INVOICE_CHANNEL,
  INVOICE_CHANNEL_LABELS,
  INVOICE_STATUS,
  QUERY_KEYS,
  ROUTES,
} from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { usePermission } from '@/hooks/usePermission';
import { getInvoice } from '@/services/payment.service';
import { formatCurrency, formatDateTime } from '@/utils/format';
import { canCollectCash } from '@/utils/invoice';
import { InvoiceCashModal } from './InvoiceCashModal';
import { canIssueReceipt, invoiceDeadline, invoiceLabel } from './invoiceDetails';
import InvoiceEnrollment from './InvoiceEnrollment';
import InvoicePaymentHistory from './InvoicePaymentHistory';
import InvoicePaymentInfo from './InvoicePaymentInfo';
import InvoiceReceiptActions from './InvoiceReceiptActions';
import InvoiceStatusTag from './InvoiceStatusTag';
import { InvoiceTransferClaim } from './InvoiceTransferClaim';
import './invoices.css';

const REFRESH_INTERVAL_MS = 5000;
const canRefresh = (invoice) =>
  invoice?.status === INVOICE_STATUS.PENDING && invoice.channel === INVOICE_CHANNEL.ONLINE;

function InvoiceSummary({ invoice }) {
  return (
    <Card title="Thông tin hóa đơn">
      <Descriptions
        column={1}
        items={[
          { key: 'member', label: 'Hội viên', children: invoice.user?.fullName ?? '—' },
          { key: 'item', label: 'Khóa học / Giao dịch', children: invoiceLabel(invoice) },
          {
            key: 'channel',
            label: 'Kênh thanh toán',
            children: INVOICE_CHANNEL_LABELS[invoice.channel] ?? invoice.channel,
          },
          {
            key: 'createdAt',
            label: 'Ngày tạo',
            children: formatDateTime(invoice.createdAt) || '—',
          },
          {
            key: 'paidAt',
            label: 'Ngày thanh toán',
            children: formatDateTime(invoice.paidAt) || '—',
          },
        ]}
      />
    </Card>
  );
}

function InvoiceAmount({ invoice }) {
  const deadline = formatDateTime(invoiceDeadline(invoice));
  return (
    <Card className="scms-invoice-amount">
      <Flex vertical gap="small">
        <Typography.Text type="secondary">Tổng tiền hóa đơn</Typography.Text>
        <Typography.Text className="scms-invoice-amount__total" strong>
          {formatCurrency(invoice.amount, invoice.currency)}
        </Typography.Text>
        {deadline && (
          <div className="scms-invoice-amount__deadline">
            <ClockCircleOutlined aria-hidden />
            <div>
              <Typography.Text type="secondary">Hạn thanh toán</Typography.Text>
              <br />
              <Typography.Text strong>{deadline}</Typography.Text>
            </div>
          </div>
        )}
      </Flex>
    </Card>
  );
}

function InvoiceDetails({
  invoice,
  viewerId,
  cashCollected,
  isChecking,
  onRefresh,
  onCollectCash,
}) {
  const { can } = usePermission();
  const showCash = canCollectCash({
    invoice,
    canRecordCash: can(PERMISSIONS.PAYMENT_RECORD_CASH),
  });
  return (
    <>
      <header className="scms-page-header">
        <Flex justify="space-between" align="center" gap="middle" wrap>
          <Flex vertical gap="small">
            <Typography.Title level={2}>Hóa đơn {invoice.code}</Typography.Title>
            <div>
              <InvoiceStatusTag status={invoice.status} />
            </div>
          </Flex>
          <Flex gap="small" wrap>
            <InvoiceTransferClaim invoice={invoice} viewerId={viewerId} />
            {showCash && (
              <Button type="primary" icon={<DollarOutlined />} onClick={onCollectCash}>
                Thu tiền mặt
              </Button>
            )}
            {canIssueReceipt({ invoice, viewerId, can }) && (
              <InvoiceReceiptActions key={invoice.id} invoice={invoice} viewerId={viewerId} />
            )}
          </Flex>
        </Flex>
      </header>
      {cashCollected && invoice.status === INVOICE_STATUS.PAID && (
        <Alert
          type="success"
          showIcon
          title="Đã thu tiền mặt và xác nhận đăng ký khóa học"
          description="Trạng thái hóa đơn, lịch sử thanh toán và đăng ký khóa học liên quan đã được cập nhật."
        />
      )}
      <div className="scms-invoice-summary">
        <div className="scms-invoice-summary__payment">
          <InvoiceAmount invoice={invoice} />
          <InvoiceEnrollment invoice={invoice} viewerId={viewerId} />
        </div>
        <InvoiceSummary invoice={invoice} />
      </div>
      {invoice.userId === viewerId && (
        <InvoicePaymentInfo
          key={invoice.id}
          invoice={invoice}
          isChecking={isChecking}
          onRefresh={onRefresh}
        />
      )}
      <InvoicePaymentHistory payments={invoice.payments ?? []} currency={invoice.currency} />
    </>
  );
}

function InvoiceContent({ query, viewerId, cashCollected, onCollectCash }) {
  if (query.isPending) return <PageLoading />;
  if (query.isError) {
    return (
      <Alert
        type="error"
        showIcon
        title="Không tải được hóa đơn"
        description={query.error.message}
        action={<Button onClick={() => query.refetch()}>Thử lại</Button>}
      />
    );
  }
  const invoice = query.data?.data;
  if (!invoice) return <Empty description="Không tìm thấy hóa đơn" />;
  return (
    <InvoiceDetails
      invoice={invoice}
      viewerId={viewerId}
      cashCollected={cashCollected}
      isChecking={query.isFetching}
      onRefresh={() => query.refetch()}
      onCollectCash={() => onCollectCash(invoice)}
    />
  );
}

/** Xem hóa đơn, thu tiền mặt tại quầy và kiểm tra kết quả đăng ký khóa học (S1-55, S1-57). */
export default function InvoiceDetailPage() {
  const { invoiceId } = useParams();
  const location = useLocation();
  const id = Number(invoiceId);
  const validId = /^\d+$/.test(invoiceId) && Number.isSafeInteger(id) && id > 0;
  const { user } = useAuth();
  const [cashInvoice, setCashInvoice] = useState(null);
  const [cashCollected, setCashCollected] = useState(Boolean(location.state?.cashCollected));
  const query = useQuery({
    queryKey: [...QUERY_KEYS.INVOICES, 'detail', user?.id, id],
    queryFn: ({ signal }) => getInvoice(id, signal),
    enabled: validId,
    refetchInterval: ({ state }) => (canRefresh(state.data?.data) ? REFRESH_INTERVAL_MS : false),
  });

  return (
    <div className="scms-invoice-page">
      <div>
        <Link className="scms-invoice-back" to={ROUTES.PAYMENTS}>
          <ArrowLeftOutlined aria-hidden />
          Danh sách hóa đơn
        </Link>
      </div>
      {validId ? (
        <InvoiceContent
          query={query}
          viewerId={user?.id}
          cashCollected={cashCollected}
          onCollectCash={setCashInvoice}
        />
      ) : (
        <Empty description="Mã hóa đơn không hợp lệ" />
      )}
      <InvoiceCashModal
        invoiceId={cashInvoice?.id}
        initialInvoice={cashInvoice}
        onClose={() => setCashInvoice(null)}
        onPaid={() => {
          setCashInvoice(null);
          setCashCollected(true);
          query.refetch();
        }}
      />
    </div>
  );
}
