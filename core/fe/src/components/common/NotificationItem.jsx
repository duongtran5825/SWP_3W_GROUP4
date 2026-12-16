import { BellOutlined } from '@ant-design/icons';
import { Button, Checkbox, Space, Tag, Typography } from 'antd';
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

function NotificationHeader({ notification, readAt, mutation, isBusy }) {
  return (
    <div
      className="scms-notification-header"
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: 8,
        marginBottom: 4,
      }}
    >
      <Typography.Text
        className="scms-notification-title"
        strong={!readAt}
        style={{ fontSize: 14, lineHeight: 1.4, color: 'var(--scms-text)' }}
      >
        {notification.title}
      </Typography.Text>
      {!readAt && (
        <Button
          type="link"
          size="small"
          style={{
            padding: 0,
            height: 'auto',
            flexShrink: 0,
            fontSize: 12,
            fontWeight: 600,
            margin: 0,
          }}
          loading={mutation.isPending && mutation.variables === notification.id}
          disabled={isBusy}
          onClick={() => mutation.mutate(notification.id)}
        >
          Đánh dấu đã đọc
        </Button>
      )}
    </div>
  );
}

function NotificationTags({ notification, kind, readAt, failedIds }) {
  return (
    <div className="scms-notification-tags" style={{ marginBottom: 6 }}>
      <Space size={[4, 4]} wrap>
        {kind && (
          <Tag color="blue" style={{ borderRadius: 4, fontSize: 11, margin: 0 }}>
            {getKindLabel(notification)}
          </Tag>
        )}
        {failedIds?.includes(notification.id) && (
          <Tag color="red" style={{ borderRadius: 4, fontSize: 11, margin: 0 }}>
            Chưa cập nhật được
          </Tag>
        )}
        <Tag
          color={readAt ? 'default' : 'orange'}
          style={{ borderRadius: 4, fontSize: 11, margin: 0 }}
        >
          {readAt ? 'Đã đọc' : 'Chưa đọc'}
        </Tag>
      </Space>
    </div>
  );
}

function NotificationBody({ notification }) {
  return (
    <div className="scms-notification-description">
      <Typography.Paragraph className="scms-notification-message">
        {formatMessage(notification.message)}
      </Typography.Paragraph>
      <Typography.Text className="scms-notification-timestamp" type="secondary">
        {formatDateTime(notification.createdAt)}
      </Typography.Text>
    </div>
  );
}

/** Nội dung và thao tác của một thông báo trong danh sách. */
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
  const { kind, readAt, id } = notification;
  const itemClass = `scms-notification-item${!readAt ? ' scms-notification-list__item--unread' : ''}`;
  const compactStyle = compact
    ? {
        padding: '12px 14px',
        borderRadius: 8,
        marginBottom: 8,
        border: '1px solid var(--scms-border-soft, var(--scms-border))',
        transition: 'all 0.2s ease',
      }
    : undefined;

  return (
    <div className={itemClass} style={compactStyle}>
      {!compact && (
        <span className="scms-notification-item__icon" aria-hidden="true">
          <BellOutlined />
        </span>
      )}
      <div className="scms-notification-meta" style={{ flex: 1, minWidth: 0 }}>
        <NotificationHeader
          notification={notification}
          readAt={readAt}
          mutation={mutation}
          isBusy={isBusy}
        />
        <NotificationTags
          notification={notification}
          kind={kind}
          readAt={readAt}
          failedIds={failedIds}
        />
        <NotificationBody notification={notification} />
      </div>
      {selectable && !readAt && (
        <Checkbox
          checked={selectedIds.includes(id)}
          disabled={isBusy}
          aria-label={`Chọn thông báo: ${notification.title}`}
          onChange={(event) => onSelectionChange(id, event.target.checked)}
          className="scms-notification-select"
        />
      )}
    </div>
  );
}
