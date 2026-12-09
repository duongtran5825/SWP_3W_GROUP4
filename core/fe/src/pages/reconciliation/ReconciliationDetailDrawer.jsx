/* eslint-disable complexity */
import { CheckCircleOutlined, CloseCircleOutlined, StopOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Alert, Button, Descriptions, Drawer, Flex, Space, Spin, Tag, Typography } from 'antd';
import { generatePath, Link } from 'react-router';
import { QUERY_KEYS, ROUTES } from '@/constants';
import { getReconciliationCase } from '@/services/reconciliation.service';
import { formatCurrency, formatDateTime } from '@/utils/format';
import {
  canConfirmManualPayment,
  canIgnoreReconciliationCase,
  canRejectReconciliationClaim,
  needsContactBeforeConfirm,
  RECONCILIATION_REASON_META,
  RECONCILIATION_STATUS_META,
} from '@/utils/reconciliation';
import { ReconciliationContactSection } from './ReconciliationContactSection';

const DRAWER_WIDTH = 600;

function CaseDescriptions({ detail }) {
  const statusMeta = RECONCILIATION_STATUS_META[detail.status];
  const reasonMeta = RECONCILIATION_REASON_META[detail.reason];
  const currency = detail.invoice?.currency;

  const items = [
    {
      key: 'status',
      label: 'Trạng thái',
      children: (
        <Space size="small">
          <Tag color={statusMeta?.color}>{statusMeta?.label ?? detail.status}</Tag>
          {detail.overdue && <Tag color="red">Quá hạn xử lý</Tag>}
        </Space>
      ),
    },
    {
      key: 'reason',
      label: 'Lý do',
      children: <Tag color={reasonMeta?.color}>{reasonMeta?.label ?? detail.reason}</Tag>,
    },
    {
      key: 'member',
      label: 'Hội viên',
      children: detail.member
        ? `${detail.member.fullName}${detail.member.phone ? ` — ${detail.member.phone}` : ''}`
        : 'Chưa xác định',
    },
    {
      key: 'invoice',
      label: 'Hóa đơn liên quan',
      children: detail.invoice ? (
        <Link to={generatePath(ROUTES.INVOICE_DETAIL, { invoiceId: String(detail.invoice.id) })}>
          {detail.invoice.code}
        </Link>
      ) : (
        'Chưa gắn hóa đơn'
      ),
    },
    {
      key: 'amount',
      label: 'Số tiền trên phiếu',
      children: <Typography.Text strong>{formatCurrency(detail.amount, currency)}</Typography.Text>,
    },
    ...(detail.invoice
      ? [
          {
            key: 'progress',
            label: 'Đã nhận / Còn thiếu',
            children: `${formatCurrency(detail.invoiceReceived ?? 0, currency)} / ${formatCurrency(detail.invoiceMissing ?? 0, currency)} (Tổng ${formatCurrency(detail.invoice.amount, currency)})`,
          },
        ]
      : []),
    { key: 'createdAt', label: 'Thời gian tạo', children: formatDateTime(detail.createdAt) || '—' },
    ...(detail.note
      ? [{ key: 'note', label: 'Ghi chú / Thông tin báo chuyển', children: detail.note }]
      : []),
    ...(detail.webhookLog
      ? [
          {
            key: 'webhook',
            label: 'Mã giao dịch SePay',
            children: detail.webhookLog.providerTransactionId || '—',
          },
        ]
      : []),
  ];

  return <Descriptions column={1} size="small" bordered items={items} />;
}

function DrawerActions({ detail, onConfirm, onReject, onIgnore }) {
  const showConfirm = canConfirmManualPayment(detail);
  const showReject = canRejectReconciliationClaim(detail);
  const showIgnore = canIgnoreReconciliationCase(detail);
  if (!showConfirm && !showReject && !showIgnore) return null;

  const missingContact = needsContactBeforeConfirm(detail);

  return (
    <Flex gap="small" justify="end" wrap>
      {showIgnore && (
        <Button icon={<StopOutlined />} onClick={() => onIgnore(detail)}>
          Bỏ qua giao dịch
        </Button>
      )}
      {showReject && (
        <Button
          danger
          icon={<CloseCircleOutlined />}
          disabled={missingContact}
          onClick={() => onReject(detail)}
        >
          Từ chối báo chuyển
        </Button>
      )}
      {showConfirm && (
        <Button
          type="primary"
          icon={<CheckCircleOutlined />}
          disabled={missingContact}
          onClick={() => onConfirm(detail)}
        >
          Xác nhận thanh toán thủ công
        </Button>
      )}
    </Flex>
  );
}

/** Drawer chi tiết phiếu đối soát, nhật ký liên hệ và nút xác nhận thanh toán thủ công (S2-49). */
export function ReconciliationDetailDrawer({ caseId, onClose, onConfirm, onReject, onIgnore }) {
  const query = useQuery({
    queryKey: [...QUERY_KEYS.RECONCILIATIONS, 'detail', caseId],
    queryFn: () => getReconciliationCase(caseId),
    enabled: Boolean(caseId),
  });
  const detail = query.data?.data;
  const missingContact =
    detail &&
    (canConfirmManualPayment(detail) || canRejectReconciliationClaim(detail)) &&
    needsContactBeforeConfirm(detail);

  return (
    <Drawer
      open={Boolean(caseId)}
      width={DRAWER_WIDTH}
      title={caseId ? `Chi tiết phiếu đối soát #${caseId}` : 'Chi tiết phiếu đối soát'}
      onClose={onClose}
      destroyOnHidden
      footer={
        detail && (
          <DrawerActions
            detail={detail}
            onConfirm={onConfirm}
            onReject={onReject}
            onIgnore={onIgnore}
          />
        )
      }
    >
      {query.isPending ? (
        <Flex justify="center" style={{ padding: 40 }}>
          <Spin />
        </Flex>
      ) : query.isError ? (
        <Alert
          type="error"
          showIcon
          title="Không tải được chi tiết phiếu đối soát"
          description={query.error.message}
          action={<Button onClick={() => query.refetch()}>Thử lại</Button>}
        />
      ) : detail ? (
        <Space orientation="vertical" size="middle" style={{ width: '100%' }}>
          {missingContact && (
            <Alert
              type="warning"
              showIcon
              title="Cần ghi nhận ít nhất 1 lần liên hệ hội viên trước khi xác nhận hoặc từ chối"
              description="Theo quy định BR-PAY-19, vui lòng lưu thông tin liên hệ với hội viên ở phần bên dưới để mở khóa nút xử lý."
            />
          )}
          <CaseDescriptions detail={detail} />
          <ReconciliationContactSection record={detail} />
        </Space>
      ) : null}
    </Drawer>
  );
}
