import {
  BellOutlined,
  BookOutlined,
  CalendarOutlined,
  CheckOutlined,
  ClockCircleOutlined,
  CreditCardOutlined,
  FileExclamationOutlined,
  IdcardOutlined,
  LockOutlined,
  StopOutlined,
  TrophyOutlined,
} from '@ant-design/icons';
import { Button, Checkbox, Tag } from 'antd';
import { NOTIFICATION_KIND_LABELS } from '@/constants';
import { formatDateTime } from '@/utils/format';

const getKindLabel = ({ kind, kindLabel }) => kindLabel ?? NOTIFICATION_KIND_LABELS[kind] ?? kind;

function formatMessage(message) {
  if (!message) return '';
  return message.replace(
    /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})/g,
    (match) => formatDateTime(match),
  );
}

const kindIcons = {
  MEMBERSHIP_EXPIRY_REMINDER: [ClockCircleOutlined, 'warning'],
  MEMBERSHIP_EXPIRED: [IdcardOutlined, 'warning'],
  MEMBERSHIP_FROZEN: [IdcardOutlined],
  WAITLIST_OFFER: [CalendarOutlined, 'success'],
  ACCOUNT_LOCKED: [LockOutlined, 'danger'],
  BOOKING_BLOCKED: [StopOutlined, 'warning'],
  CLASS_CHANGED: [CalendarOutlined],
  CLASS_CANCELLED: [StopOutlined, 'danger'],
  TRAINING_PLAN_PUBLISHED: [BookOutlined, 'purple'],
  TRAINING_RESULT_CREATED: [TrophyOutlined, 'success'],
  PAYMENT_CONFIRMED: [CreditCardOutlined, 'success'],
  PAYMENT_TOPUP_REQUIRED: [CreditCardOutlined, 'warning'],
  PAYMENT_REVIEW_ALERT: [CreditCardOutlined, 'warning'],
  PAYMENT_REFUND: [CreditCardOutlined, 'success'],
  PAYMENT_CLAIM_REJECTED: [CreditCardOutlined, 'danger'],
  INVOICE_EXPIRED: [FileExclamationOutlined, 'warning'],
};

function NotificationIcon({ kind, readAt }) {
  const [Icon, tone] = kindIcons[kind] ?? [BellOutlined];
  return (
    <span className="scms-notification-item__icon" data-tone={tone}>
      <Icon aria-hidden="true" />
      {!readAt && (
        <span role="img" aria-label="Chưa đọc" title="Chưa đọc" className="scms-notification-dot" />
      )}
    </span>
  );
}

function NotificationContent({ notification, compact, failedIds }) {
  const { id, title, readAt, createdAt, message } = notification;
  const label = getKindLabel(notification);
  const status = readAt ? 'Đã đọc' : 'Chưa đọc';
  return (
    <div className="scms-notification-meta">
      <div className="scms-notification-title">{title}</div>
      {message && <p className="scms-notification-message">{formatMessage(message)}</p>}
      <div className="scms-notification-details">
        {label && label !== title && <span>{label}</span>}
        <time dateTime={createdAt}>{formatDateTime(createdAt)}</time>
        {compact && <span>{status}</span>}
        {failedIds?.includes(id) && <Tag color="red">Chưa cập nhật được</Tag>}
      </div>
    </div>
  );
}

/** Nội dung và thao tác dùng chung cho hộp thư và chuông thông báo. */
export function NotificationItem({
  notification,
  mutation,
  compact,
  selectable,
  selectedIds = [],
  onSelectionChange,
  isBusy,
  failedIds,
}) {
  const { id, title, kind, readAt } = notification;
  const selected = !readAt && selectedIds.includes(id);

  return (
    <div className="scms-notification-item" data-unread={!readAt} data-selected={selected}>
      {selectable && !readAt && (
        <Checkbox
          checked={selected}
          disabled={isBusy}
          aria-label={`Chọn thông báo: ${title}`}
          onChange={(event) => onSelectionChange(id, event.target.checked)}
          className="scms-notification-select"
        />
      )}
      {!compact && <NotificationIcon kind={kind} readAt={readAt} />}
      <NotificationContent notification={notification} compact={compact} failedIds={failedIds} />
      {!readAt && (
        <Button
          className="scms-notification-read"
          type="link"
          size="small"
          icon={<CheckOutlined aria-hidden="true" />}
          loading={mutation.isPending && mutation.variables === id}
          disabled={isBusy}
          onClick={() => mutation.mutate(id)}
        >
          Đánh dấu đã đọc
        </Button>
      )}
    </div>
  );
}
