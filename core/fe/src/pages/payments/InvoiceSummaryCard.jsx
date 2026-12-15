import { Card } from 'antd';
import { INVOICE_CHANNEL_LABELS } from '@/constants';
import { formatCurrency, formatDateTime } from '@/utils/format';
import { invoiceDeadline, invoiceLabel } from './invoiceDetails';
import InvoiceStatusTag from './InvoiceStatusTag';

/** Tổng tiền và thông tin đối chiếu từ hóa đơn gốc. */
export function InvoiceSummaryCard({ invoice }) {
  const deadline = invoiceDeadline(invoice);
  const fields = [
    ['Hội viên', invoice.user?.fullName],
    ['Nội dung', invoiceLabel(invoice)],
    ['Kênh thanh toán', INVOICE_CHANNEL_LABELS[invoice.channel] ?? invoice.channel],
    ['Ngày tạo', formatDateTime(invoice.createdAt)],
  ];
  if (invoice.paidAt) fields.push(['Ngày thanh toán', formatDateTime(invoice.paidAt)]);
  if (deadline) fields.push(['Hạn thanh toán', formatDateTime(deadline)]);
  if (invoice.durationDays && !invoice.membership) {
    fields.push(['Thời hạn gói', invoice.durationDays + ' ngày']);
  }
  return (
    <Card className="invoice-breakdown" aria-label="Thông tin hóa đơn">
      <div className="invoice-balance">
        <div>
          Tổng tiền hóa đơn
          <strong>{formatCurrency(invoice.amount, invoice.currency)}</strong>
        </div>
        <InvoiceStatusTag status={invoice.status} />
      </div>
      <dl className="invoice-fields">
        {fields.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value || '—'}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
