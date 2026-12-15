import { HistoryOutlined } from '@ant-design/icons';
import { Card, Empty } from 'antd';
import { PAYMENT_PROVIDER_LABELS } from '@/constants';
import { formatCurrency, formatDateTime } from '@/utils/format';

/** Liệt kê từng khoản thực nhận, kể cả khi hóa đơn cần đối soát. */
export default function InvoicePaymentHistory({ payments, currency }) {
  return (
    <Card
      className="invoice-history"
      title={
        <>
          <HistoryOutlined /> Lịch sử thanh toán
        </>
      }
      extra={<span>{payments.length} giao dịch</span>}
    >
      {payments.length === 0 && (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có thanh toán" />
      )}
      {payments.map((payment) => (
        <dl key={payment.id} className="invoice-transaction">
          <div>
            <dt>Thời điểm</dt>
            <dd>{formatDateTime(payment.paidAt) || '—'}</dd>
          </div>
          <div>
            <dt>Phương thức</dt>
            <dd>{PAYMENT_PROVIDER_LABELS[payment.provider] ?? payment.provider}</dd>
          </div>
          <div>
            <dt>Mã tham chiếu</dt>
            <dd>{payment.reference || '—'}</dd>
          </div>
          <div>
            <dt>Người thu</dt>
            <dd>{payment.actor?.fullName ?? 'Hệ thống'}</dd>
          </div>
          <div>
            <dt>Số tiền thực nhận</dt>
            <dd>{formatCurrency(payment.receivedAmount, currency)}</dd>
          </div>
        </dl>
      ))}
    </Card>
  );
}
