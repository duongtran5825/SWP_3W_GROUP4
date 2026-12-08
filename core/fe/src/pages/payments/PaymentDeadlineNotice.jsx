import { Alert } from 'antd';
import { INVOICE_CHANNEL, INVOICE_STATUS } from '@/constants';
import { usePaymentDeadline } from '@/hooks/usePaymentDeadline';
import { formatDateTime } from '@/utils/format';

/** Cảnh báo khi hóa đơn khóa học đã quá hạn thanh toán gốc (S1-55). */
export function PaymentDeadlineNotice({ invoice }) {
  const { now, expired } = usePaymentDeadline(invoice);
  if (!expired || invoice?.status !== INVOICE_STATUS.PENDING) return null;
  const awaiting =
    invoice.channel === INVOICE_CHANNEL.ONLINE &&
    Boolean(invoice.holdReleaseAt) &&
    new Date(invoice.holdReleaseAt).getTime() > now;
  return (
    <Alert
      showIcon
      type="warning"
      style={{ marginBottom: 16 }}
      title={awaiting ? 'Hết hạn chuyển tiền, đang chờ xác nhận ngân hàng' : 'Hết hạn giữ chỗ'}
      description={
        awaiting
          ? `Không thu hoặc chuyển thêm tiền. Hệ thống chờ đến ${formatDateTime(invoice.holdReleaseAt)} để nhận thông báo cho khoản đã chuyển đúng hạn.`
          : 'Không thu thêm vào hóa đơn này. Nếu đã giao tiền mặt, nhân viên cần hoàn lại hoặc đăng ký lại sau khi kiểm tra chỗ.'
      }
    />
  );
}
