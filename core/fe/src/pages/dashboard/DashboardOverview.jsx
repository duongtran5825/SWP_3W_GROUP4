import { ArrowRightOutlined, BellOutlined, CalendarOutlined } from '@ant-design/icons';
import { Button, Card, Skeleton, Typography } from 'antd';
import { Link } from 'react-router';
import { ROUTES } from '@/constants';
import { usePermission } from '@/hooks/usePermission';
import { routeRegistry } from '@/router/routeRegistry';
import { vietnamInput } from '@/utils/schedule';
import { formatDateTime } from '@/utils/format';
import { getNotificationPreview, hasRegisteredRoute, resolveScheduleAction } from './dashboardData';

const SCHEDULE_LABELS = Object.freeze({
  own: 'Lịch tập của bạn',
  teaching: 'Lịch dạy của bạn',
  management: 'Lịch trung tâm',
});

function QueryFeedback({ query }) {
  if (query.isPending) return <Skeleton active title={false} paragraph={{ rows: 2 }} />;
  if (!query.isError) return null;
  return (
    <div className="scms-dashboard-query-feedback" role="status">
      <Typography.Text type="secondary">Chưa tải được dữ liệu. Vui lòng thử lại.</Typography.Text>
      <Button size="small" onClick={() => query.refetch()}>
        Thử lại
      </Button>
    </div>
  );
}

const PREVIEW_SIZE = 3;

function ScheduleBody({ overview }) {
  const { upcoming, today, fallbackMode, openClassCount } = overview;
  if (fallbackMode === 'open-classes') {
    return (
      <div className="scms-dashboard-schedule-summary">
        <Typography.Text className="scms-dashboard-overview-card__value">
          {openClassCount ?? 0} <span>lớp đang mở đăng ký</span>
        </Typography.Text>
        <Typography.Text type="secondary">
          Xem danh sách lớp đang mở để đăng ký và theo dõi lịch học của bạn.
        </Typography.Text>
      </div>
    );
  }
  if (!upcoming.length) {
    return (
      <Typography.Text type="secondary">Không còn buổi học nào trong tuần này.</Typography.Text>
    );
  }
  return (
    <div className="scms-dashboard-list">
      {upcoming.slice(0, PREVIEW_SIZE).map((item) => {
        const start = vietnamInput(item.startAt);
        return (
          <div
            className="scms-dashboard-entry"
            key={item.id ?? [item.className, item.startAt, item.room].join('-')}
          >
            <time dateTime={item.startAt}>
              <strong>{start.format('HH:mm')}</strong>
              {start.format('DD/MM')}
            </time>
            <div>
              <strong>{item.className}</strong>
              <span>
                {start.valueOf() <= today.valueOf() && 'Đang diễn ra · '}
                {item.room}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ScheduleOverview({ overview }) {
  const { can } = usePermission();
  const { kind, schedule } = overview;
  const action = resolveScheduleAction(routeRegistry, can, kind);
  return (
    <Card className="scms-dashboard-overview-card">
      <div className="scms-dashboard-overview-card__heading">
        <span className="scms-dashboard-overview-card__icon">
          <CalendarOutlined />
        </span>
        <Typography.Text strong>{SCHEDULE_LABELS[kind] || 'Khám phá lớp học'}</Typography.Text>
        {kind && schedule.isSuccess && !overview.fallbackMode && (
          <small>{overview.upcoming.length} buổi còn lại trong tuần</small>
        )}
      </div>
      {!kind ? (
        <Typography.Paragraph type="secondary">
          Chọn một khu vực bên dưới để bắt đầu công việc của bạn.
        </Typography.Paragraph>
      ) : (
        <>
          <QueryFeedback query={schedule} />
          {!schedule.isPending && !schedule.isError && <ScheduleBody overview={overview} />}
        </>
      )}
      {action && (
        <Link className="scms-dashboard-overview-card__link" to={action.path}>
          {action.label} <ArrowRightOutlined />
        </Link>
      )}
    </Card>
  );
}

function NotificationOverview({ query }) {
  const unreadCount = query.data?.meta?.unreadCount;
  const items = getNotificationPreview(query.data?.data, PREVIEW_SIZE);
  const hasNotificationsPage = hasRegisteredRoute(routeRegistry, ROUTES.NOTIFICATIONS);
  return (
    <Card className="scms-dashboard-overview-card">
      <div className="scms-dashboard-overview-card__heading">
        <span className="scms-dashboard-overview-card__icon">
          <BellOutlined />
        </span>
        <Typography.Text strong>Thông báo</Typography.Text>
        {Number.isFinite(unreadCount) && <small>{unreadCount} chưa đọc</small>}
      </div>
      <QueryFeedback query={query} />
      {!query.isPending && !query.isError && (
        <div className="scms-dashboard-list">
          {items.map((item) => (
            <div key={item.id} className="scms-dashboard-entry" data-unread={!item.readAt}>
              <div>
                <strong>
                  {!item.readAt && <i aria-label="Chưa đọc" />}
                  {item.title}
                </strong>
                <span>{formatDateTime(item.createdAt)}</span>
              </div>
            </div>
          ))}
          {!items.length && <Typography.Text type="secondary">Chưa có thông báo.</Typography.Text>}
        </div>
      )}
      {hasNotificationsPage && (
        <Link className="scms-dashboard-overview-card__link" to={ROUTES.NOTIFICATIONS}>
          Xem thông báo <ArrowRightOutlined />
        </Link>
      )}
    </Card>
  );
}

/** Tóm tắt lịch tuần và số thông báo do API trả; không thay lỗi/loading bằng số 0. */
export function DashboardOverview({ overview }) {
  return (
    <div className="scms-dashboard-overview">
      <ScheduleOverview overview={overview} />
      <NotificationOverview query={overview.notifications} />
    </div>
  );
}
