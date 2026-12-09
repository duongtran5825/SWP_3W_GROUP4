/* eslint-disable max-lines */
import { ClockCircleOutlined, ReloadOutlined, SyncOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Descriptions, Flex, Image, Space, Tag, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { INVOICE_CHANNEL, INVOICE_STATUS } from '@/constants';
import { formatCurrency, formatDateTime } from '@/utils/format';
import { getClaimStatusMeta, getOnlinePaymentState } from '@/utils/paymentQr';

const DEADLINE_CHECK_MS = 1000;
const QR_WIDTH = 200;

function ClaimStatusBanner({ claim }) {
  const meta = getClaimStatusMeta(claim);
  if (!meta) return null;
  return <Alert type={meta.type} showIcon title={meta.title} description={meta.description} />;
}

function TransferDetails({ instruction, currency, state }) {
  const items = [
    { key: 'bank', label: 'Ngân hàng', children: instruction.bankCode },
    {
      key: 'account',
      label: 'Số tài khoản',
      children: <Typography.Text copyable>{instruction.accountNumber}</Typography.Text>,
    },
    ...(instruction.accountName
      ? [{ key: 'accountName', label: 'Chủ tài khoản', children: instruction.accountName }]
      : []),
    {
      key: 'amount',
      label: state.isUnderpaid ? 'Số tiền cần chuyển bổ sung' : 'Số tiền cần chuyển',
      children: (
        <Typography.Text strong copyable={{ text: String(instruction.amount) }}>
          {formatCurrency(instruction.amount, currency)}
        </Typography.Text>
      ),
    },
    {
      key: 'content',
      label: 'Nội dung chuyển khoản',
      children: (
        <Typography.Text strong copyable>
          {instruction.content}
        </Typography.Text>
      ),
    },
  ];

  return (
    <Space orientation="vertical" size="middle" style={{ width: '100%' }}>
      {state.isUnderpaid && (
        <Alert
          type="warning"
          showIcon
          title={`Đã nhận ${formatCurrency(state.receivedAmount, currency)} / ${formatCurrency(state.amount, currency)}`}
          description={`Vui lòng chuyển bổ sung đúng ${formatCurrency(instruction.amount, currency)} với cùng nội dung chuyển khoản bên dưới.`}
        />
      )}
      <div className="scms-qr-panel">
        {instruction.qrUrl && (
          <div className="scms-qr-frame">
            <Image
              src={instruction.qrUrl}
              alt="Mã VietQR chuyển khoản SePay"
              width={QR_WIDTH}
              preview={false}
            />
            <Typography.Text type="secondary" className="scms-qr-hint">
              Quét bằng ứng dụng ngân hàng để điền sẵn số tiền và nội dung
            </Typography.Text>
          </div>
        )}
        <Descriptions column={1} bordered size="small" items={items} />
      </div>
      <Alert
        type="info"
        showIcon
        title="Giữ nguyên chính xác nội dung chuyển khoản để hệ thống tự động đối soát"
        description="Sau khi chuyển khoản thành công, trạng thái hóa đơn sẽ tự động cập nhật trong giây lát mà không cần tải lại trang."
      />
    </Space>
  );
}

function PendingOnlineBody({ invoice, state }) {
  if (invoice.paymentBlockReason) {
    return <Alert type="warning" showIcon title={invoice.paymentBlockReason} />;
  }
  if (state.isOverpaid) {
    return (
      <Alert
        type="warning"
        showIcon
        title={`Đã ghi nhận ${formatCurrency(state.receivedAmount, invoice.currency)} — đang chờ trung tâm xác nhận`}
        description="Hệ thống đã nhận đủ/thừa số tiền hóa đơn. Không cần chuyển thêm; quản lý sẽ đối soát và kích hoạt khóa học sớm nhất."
      />
    );
  }
  if (state.isGracePeriod) {
    return (
      <Alert
        type="warning"
        showIcon
        title="Hết hạn chuyển tiền — đang chờ xác nhận ngân hàng"
        description={`Không chuyển thêm tiền. Hệ thống đang chờ đến ${formatDateTime(state.holdReleaseAt)} để ghi nhận giao dịch bạn đã chuyển đúng hạn.`}
      />
    );
  }
  if (state.countdown.expired) {
    return <Alert type="warning" showIcon title="Đã hết hạn thanh toán hóa đơn này" />;
  }
  if (invoice.paymentInstruction) {
    return (
      <TransferDetails
        instruction={invoice.paymentInstruction}
        currency={invoice.currency}
        state={state}
      />
    );
  }
  return (
    <Alert
      type="info"
      showIcon
      title="Chưa có thông tin chuyển khoản"
      description="Liên hệ lễ tân nếu bạn cần hỗ trợ thanh toán hóa đơn này."
    />
  );
}

function SettledOnlineBanner({ invoice }) {
  if (invoice.status === INVOICE_STATUS.PAID) {
    return (
      <Alert
        type="success"
        showIcon
        title="Đã nhận thanh toán thành công"
        description={
          invoice.paidAt
            ? `Hệ thống đã xác nhận thanh toán lúc ${formatDateTime(invoice.paidAt)} và cập nhật đăng ký khóa học.`
            : 'Hóa đơn đã được thanh toán đầy đủ và cập nhật đăng ký khóa học.'
        }
      />
    );
  }
  if (invoice.status === INVOICE_STATUS.FAILED) {
    return (
      <Alert
        type="warning"
        showIcon
        title="Hóa đơn đã hết hạn thanh toán"
        description={
          invoice.claimDeadline
            ? `Nếu bạn đã chuyển khoản trước khi hết hạn, vui lòng liên hệ trung tâm kèm biên lai trước ${formatDateTime(invoice.claimDeadline)}.`
            : 'Vui lòng tạo đơn đăng ký mới nếu lớp vẫn còn chỗ.'
        }
      />
    );
  }
  return (
    <Alert
      type="info"
      showIcon
      title="Hóa đơn đã được hoàn tiền"
      description="Khoản thanh toán của hóa đơn này đã được chuyển sang quy trình hoàn tiền."
    />
  );
}

/** Màn QR SePay và theo dõi trạng thái thanh toán theo thời gian thực (Màn 15, S2-48). */
export default function InvoicePaymentInfo({ invoice, isChecking = false, onRefresh }) {
  const [now, setNow] = useState(() => Date.now());
  const pending = invoice.status === INVOICE_STATUS.PENDING;
  const isOnline = invoice.channel === INVOICE_CHANNEL.ONLINE;
  const state = getOnlinePaymentState(invoice, now);

  useEffect(() => {
    if (!pending || !isOnline || !state.deadline) return undefined;
    const timer = window.setInterval(() => setNow(Date.now()), DEADLINE_CHECK_MS);
    return () => window.clearInterval(timer);
  }, [pending, isOnline, state.deadline]);

  if (!isOnline) {
    return pending ? (
      <Alert type="info" showIcon title="Thanh toán hóa đơn tại quầy lễ tân" />
    ) : null;
  }

  return (
    <Card
      title="Thanh toán QR & Theo dõi trạng thái"
      extra={
        pending && (
          <Flex align="center" gap="small" wrap>
            {!state.countdown.expired && state.countdown.label && (
              <Tag color="gold" icon={<ClockCircleOutlined />} className="scms-qr-countdown">
                Còn {state.countdown.label}
              </Tag>
            )}
            <Tag color="processing" icon={<SyncOutlined spin={isChecking} />}>
              Tự động kiểm tra mỗi 5s
            </Tag>
            {onRefresh && (
              <Button
                size="small"
                icon={<ReloadOutlined />}
                loading={isChecking}
                onClick={onRefresh}
              >
                Kiểm tra ngay
              </Button>
            )}
          </Flex>
        )
      }
    >
      <Space orientation="vertical" size="middle" style={{ width: '100%' }}>
        {pending ? (
          <PendingOnlineBody invoice={invoice} state={state} />
        ) : (
          <SettledOnlineBanner invoice={invoice} />
        )}
        <ClaimStatusBanner claim={state.latestClaim} />
      </Space>
    </Card>
  );
}
