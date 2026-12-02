import { DownloadOutlined, PrinterOutlined } from '@ant-design/icons';
import { useMutation, useQuery } from '@tanstack/react-query';
import { amountInWords } from '@scms/shared';
import { Alert, App, Button, Flex, Modal } from 'antd';
import { useState } from 'react';
import { PageLoading } from '@/components/common/PageLoading';
import { PAYMENT_PROVIDER_LABELS, QUERY_KEYS } from '@/constants';
import { downloadReceipt, getReceipt } from '@/services/payment.service';
import { formatCurrency, formatDateTime } from '@/utils/format';
import { invoiceLabel } from './invoiceDetails';

const DOWNLOAD_URL_LIFETIME_MS = 1000;

function saveReceipt(pdf, code) {
  const url = URL.createObjectURL(pdf);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${code}.pdf`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), DOWNLOAD_URL_LIFETIME_MS);
}

function ReceiptDocument({ receipt }) {
  const { invoice, center, currency } = receipt;
  const fields = [
    ['Mã hóa đơn', invoice.code],
    ['Hội viên', invoice.user?.fullName ?? '—'],
    ['Khóa học / Giao dịch', invoiceLabel(invoice)],
    ['Ngày thanh toán', formatDateTime(invoice.paidAt) || '—'],
    ['Số tiền', formatCurrency(invoice.amount, currency)],
    ['Bằng chữ', amountInWords(invoice.amount)],
  ];
  return (
    <article className="scms-printable scms-receipt-document">
      {center?.name && (
        <header className="scms-receipt-document__center">
          <strong>{center.name}</strong>
          {center.address && <div>{center.address}</div>}
          {center.phone && <div>{center.phone}</div>}
        </header>
      )}
      <h2>Biên lai thanh toán</h2>
      <dl className="scms-receipt-document__fields">
        {fields.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {invoice.payments?.length > 0 && (
        <>
          <h3>Các lần thanh toán</h3>
          <ul className="scms-receipt-document__payments">
            {invoice.payments.map((payment) => (
              <li key={payment.id}>
                <strong>{formatCurrency(payment.receivedAmount, currency)}</strong>
                <div>{PAYMENT_PROVIDER_LABELS[payment.provider] ?? payment.provider}</div>
                <div>{formatDateTime(payment.paidAt)}</div>
                {payment.reference && <div>Mã tham chiếu {payment.reference}</div>}
                {payment.actor?.fullName && <div>Người thu {payment.actor.fullName}</div>}
              </li>
            ))}
          </ul>
        </>
      )}
    </article>
  );
}

function PrintPreview({ invoiceId, viewerId, open, onClose }) {
  const query = useQuery({
    queryKey: [...QUERY_KEYS.INVOICES, 'receipt', viewerId, invoiceId],
    queryFn: ({ signal }) => getReceipt(invoiceId, signal),
    enabled: open,
    staleTime: 0,
  });
  const receipt = query.isSuccess && !query.isFetching ? query.data?.data : null;
  return (
    <Modal
      title="Xem trước biên lai"
      open={open}
      onCancel={onClose}
      cancelText="Đóng"
      okText="In biên lai"
      onOk={() => window.print()}
      okButtonProps={{ disabled: !receipt }}
      destroyOnHidden
    >
      {query.isFetching && <PageLoading />}
      {query.isError && (
        <Alert
          showIcon
          type="error"
          title="Không tải được bản in"
          description={query.error.message}
          action={<Button onClick={() => query.refetch()}>Thử lại</Button>}
        />
      )}
      {receipt && <ReceiptDocument receipt={receipt} />}
    </Modal>
  );
}

/** Tải PDF gốc hoặc mở mẫu in có dữ liệu được kiểm tra quyền trên máy chủ. */
export default function InvoiceReceiptActions({ invoice, viewerId }) {
  const { message } = App.useApp();
  const [showPrint, setShowPrint] = useState(false);
  const download = useMutation({
    mutationFn: () => downloadReceipt(invoice.id),
    onSuccess: (pdf) => saveReceipt(pdf, invoice.code),
    onError: (error) => message.error(error.message),
  });
  return (
    <>
      <Flex gap="small" wrap>
        <Button
          icon={<DownloadOutlined />}
          loading={download.isPending}
          onClick={() => download.mutate()}
        >
          Tải PDF
        </Button>
        <Button type="primary" icon={<PrinterOutlined />} onClick={() => setShowPrint(true)}>
          In biên lai
        </Button>
      </Flex>
      <PrintPreview
        invoiceId={invoice.id}
        viewerId={viewerId}
        open={showPrint}
        onClose={() => setShowPrint(false)}
      />
    </>
  );
}
