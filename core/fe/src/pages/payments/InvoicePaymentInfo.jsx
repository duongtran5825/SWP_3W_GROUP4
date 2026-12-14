import { Alert, Card, Descriptions, Flex, Image, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { INVOICE_CHANNEL, INVOICE_STATUS } from '@/constants';
import { formatCurrency } from '@/utils/format';
import { invoiceDeadline } from './invoiceDetails';

const DEADLINE_CHECK_MS = 1000;
const QR_WIDTH = 160;

function TransferDetails({ instruction, currency }) {
  const [failedUrl, setFailedUrl] = useState(null);
  return (
    <Card title="Thông tin chuyển khoản">
      <Flex align="center" gap="large" wrap>
        {instruction.qrUrl && failedUrl === instruction.qrUrl && (
          <Alert
            type="warning"
            showIcon
            title="Không tải được mã QR. Bạn có thể nhập thông tin chuyển khoản bên dưới."
          />
        )}
        {instruction.qrUrl && failedUrl !== instruction.qrUrl && (
          <Image
            src={instruction.qrUrl}
            alt="Mã QR chuyển khoản"
            width={QR_WIDTH}
            preview={false}
            onError={() => setFailedUrl(instruction.qrUrl)}
          />
        )}
        <Descriptions
          column={1}
          items={[
            { key: 'bank', label: 'Ngân hàng', children: instruction.bankCode },
            {
              key: 'account',
              label: 'Số tài khoản',
              children: <Typography.Text copyable>{instruction.accountNumber}</Typography.Text>,
            },
            ...(instruction.accountName
              ? [
                  {
                    key: 'accountName',
                    label: 'Chủ tài khoản',
                    children: instruction.accountName,
                  },
                ]
              : []),
            {
              key: 'amount',
              label: 'Số tiền cần chuyển',
              children: formatCurrency(instruction.amount, currency),
            },
            {
              key: 'content',
              label: 'Nội dung chuyển khoản',
              children: <Typography.Text copyable>{instruction.content}</Typography.Text>,
            },
          ]}
        />
      </Flex>
    </Card>
  );
}

/** Chỉ hiển thị chỉ dẫn máy chủ cung cấp khi hóa đơn còn hạn chuyển khoản. */
export default function InvoicePaymentInfo({ invoice }) {
  const deadline = invoiceDeadline(invoice);
  const [now, setNow] = useState(() => Date.now());
  const pending = invoice.status === INVOICE_STATUS.PENDING;
  useEffect(() => {
    if (!pending || !deadline) return;
    const timer = window.setInterval(() => setNow(Date.now()), DEADLINE_CHECK_MS);
    return () => window.clearInterval(timer);
  }, [deadline, pending]);
  if (!pending) return null;
  if (deadline && new Date(deadline).getTime() <= now) {
    return <Alert type="warning" showIcon title="Đã hết hạn thanh toán hóa đơn này" />;
  }
  if (invoice.paymentBlockReason) {
    return <Alert type="warning" showIcon title={invoice.paymentBlockReason} />;
  }
  if (invoice.channel === INVOICE_CHANNEL.COUNTER) {
    return <Alert type="info" showIcon title="Thanh toán hóa đơn tại quầy lễ tân" />;
  }
  if (invoice.receivedAmount >= invoice.amount) {
    return (
      <Alert
        type="info"
        showIcon
        title="Đã nhận đủ số tiền. Vui lòng chờ đối soát và không chuyển thêm."
      />
    );
  }
  if (invoice.paymentInstruction) {
    return <TransferDetails instruction={invoice.paymentInstruction} currency={invoice.currency} />;
  }
  return (
    <Alert
      type="info"
      showIcon
      title="Thanh toán chuyển khoản hiện chưa khả dụng"
      description="Liên hệ lễ tân nếu bạn cần hỗ trợ thanh toán hóa đơn này."
    />
  );
}
