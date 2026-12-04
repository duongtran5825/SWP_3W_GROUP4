import { PERMISSIONS } from '@scms/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, App, Descriptions, Modal, Typography } from 'antd';
import { PageLoading } from '@/components/common/PageLoading';
import { INVOICE_CHANNEL, QUERY_KEYS } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { usePaymentDeadline } from '@/hooks/usePaymentDeadline';
import { usePermission } from '@/hooks/usePermission';
import * as paymentService from '@/services/payment.service';
import {
  getApiAvailabilityNotice,
  getApiOperationErrorMessage,
  shouldRetryApiQuery,
} from '@/utils/apiAvailability';
import { formatCurrency } from '@/utils/format';
import { canCollectCash, cashDue, invoiceReceived } from '@/utils/invoice';
import { invoiceLabel } from './invoiceDetails';
import { PaymentDeadlineNotice } from './PaymentDeadlineNotice';

function CashInvoiceSummary({ invoice }) {
  const topup = invoice.channel === INVOICE_CHANNEL.ONLINE;
  return (
    <Descriptions column={1} bordered size="small">
      <Descriptions.Item label="Mã hóa đơn">{invoice.code}</Descriptions.Item>
      <Descriptions.Item label="Hội viên">{invoice.user?.fullName ?? '—'}</Descriptions.Item>
      <Descriptions.Item label="Khóa học / Giao dịch">{invoiceLabel(invoice)}</Descriptions.Item>
      {topup && (
        <Descriptions.Item label="Đã chuyển khoản">
          {formatCurrency(invoiceReceived(invoice), invoice.currency)} /{' '}
          {formatCurrency(invoice.amount, invoice.currency)}
        </Descriptions.Item>
      )}
      <Descriptions.Item label={topup ? 'Số tiền mặt cần thu bù' : 'Số tiền phải thu'}>
        <Typography.Text strong>
          {formatCurrency(cashDue(invoice), invoice.currency)}
        </Typography.Text>
      </Descriptions.Item>
    </Descriptions>
  );
}

function CashPaymentContent({ query, invoice, mutation, canCollect }) {
  if (!invoice && query.isPending) return <PageLoading />;
  if (!invoice && query.isError) {
    const notice = getApiAvailabilityNotice(query.error, 'Chi tiết hóa đơn');
    return (
      <Alert showIcon type={notice.type} title={notice.message} description={notice.description} />
    );
  }
  if (!invoice) return null;
  return (
    <>
      {mutation.isError && (
        <Alert
          showIcon
          type="error"
          style={{ marginBottom: 16 }}
          title={getApiOperationErrorMessage(mutation.error, 'ghi nhận thu tiền')}
        />
      )}
      <PaymentDeadlineNotice invoice={invoice} />
      <CashInvoiceSummary invoice={invoice} />
      <Typography.Paragraph type="secondary" style={{ marginTop: 14, marginBottom: 0 }}>
        Xác nhận khi đã nhận đủ số tiền trên hóa đơn. Đăng ký khóa học sẽ được xác nhận ngay sau khi
        hệ thống ghi nhận thanh toán thành công.
      </Typography.Paragraph>
      {!canCollect && (
        <Alert
          showIcon
          type="warning"
          style={{ marginTop: 12 }}
          title="Hóa đơn hoặc quyền hiện tại không cho phép thu tiền mặt."
        />
      )}
    </>
  );
}

/** Xác nhận thu tiền mặt tại quầy và kích hoạt đăng ký khóa học (S1-55). */
export function InvoiceCashModal({ invoiceId, initialInvoice = null, onClose, onPaid }) {
  const { user } = useAuth();
  const { can } = usePermission();
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const open = Boolean(invoiceId);
  const query = useQuery({
    queryKey: [...QUERY_KEYS.INVOICES, 'detail', user?.id, invoiceId],
    queryFn: () => paymentService.getInvoice(invoiceId),
    enabled: open && !initialInvoice,
    retry: shouldRetryApiQuery,
    staleTime: 0,
  });
  const invoice = initialInvoice ?? query.data?.data ?? null;
  const { expired } = usePaymentDeadline(invoice);
  const mutation = useMutation({
    mutationFn: paymentService.collectCash,
    onSuccess: ({ data, message: resultMessage }) => {
      message.success(resultMessage || 'Đã thu tiền mặt và xác nhận đăng ký khóa học.');
      mutation.reset();
      onPaid?.(data);
      [QUERY_KEYS.INVOICES, QUERY_KEYS.CLASSES, QUERY_KEYS.MEMBERS, QUERY_KEYS.NOTIFICATIONS].forEach(
        (queryKey) => queryClient.invalidateQueries({ queryKey }),
      );
    },
  });
  const canCollect =
    canCollectCash({ invoice, canRecordCash: can(PERMISSIONS.PAYMENT_RECORD_CASH) }) &&
    !query.isFetching &&
    !expired;

  return (
    <Modal
      open={open}
      centered
      title="Xác nhận thu tiền mặt"
      okText="Đã nhận đủ tiền"
      cancelText="Hủy"
      confirmLoading={mutation.isPending}
      okButtonProps={{ disabled: !canCollect }}
      onOk={() => mutation.mutate(invoiceId)}
      onCancel={() => {
        if (!mutation.isPending) {
          mutation.reset();
          onClose();
        }
      }}
    >
      <CashPaymentContent
        query={query}
        invoice={invoice}
        mutation={mutation}
        canCollect={canCollect}
      />
    </Modal>
  );
}
