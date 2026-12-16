import { Alert, Card, Skeleton, Statistic, Typography } from 'antd';
import { AppstoreOutlined, BellOutlined, CalendarOutlined, ReadOutlined } from '@ant-design/icons';
import { ManagementTiles } from '@/components/common/ManagementTiles';
import { getMissingApiEndpoint } from '@/utils/apiAvailability';
import { formatCurrency } from '@/utils/format';

export function DashboardKpiCard({ title, query, value, currency, Icon, tone, heading }) {
  if (query.isError && getMissingApiEndpoint(query.error)) return null;
  if (heading) {
    return (
      <div className="scms-dashboard-kpi-heading">
        <div className="scms-dashboard-kpi-heading__title">
          <Typography.Title level={3}>{title}</Typography.Title>
          {query.isPending ? (
            <Skeleton.Input active size="small" />
          ) : (
            !query.isError && (
              <span className="scms-dashboard-kpi-heading__count">
                {value(query.data)} lớp
              </span>
            )
          )}
        </div>
        {query.isError && <Alert type="error" title={query.error.message} />}
      </div>
    );
  }
  return (
    <Card size="small" className="scms-dashboard-kpi" data-tone={tone} loading={query.isPending}>
      {query.isError ? (
        <Alert type="error" title={query.error.message} />
      ) : (
        <div className="scms-dashboard-kpi__content">
          <Statistic
            title={title}
            value={value(query.data)}
            formatter={currency ? (v) => formatCurrency(v) : undefined}
          />
          <span className="scms-dashboard-kpi__icon">
            <Icon aria-hidden />
          </span>
        </div>
      )}
    </Card>
  );
}

export function MemberStats({ state, overview }) {
  const { own, openClasses } = state;
  const { upcoming, schedule, fallbackMode, notifications } = overview;
  const profile = own.data?.data ?? {};
  const remaining = schedule.isSuccess && !fallbackMode ? upcoming.length : null;

  return (
    <ManagementTiles
      tiles={[
        [
          'Khóa đã đăng ký',
          profile.registeredCourseCount ?? profile.activeCourseCount,
          ReadOutlined,
          'blue',
        ],
        ['Lớp đang mở', openClasses.data?.meta?.total, AppstoreOutlined, 'green'],
        ['Buổi còn lại tuần này', remaining, CalendarOutlined, 'purple'],
        ['Thông báo chưa đọc', notifications.data?.meta?.unreadCount, BellOutlined, 'orange'],
      ]}
    />
  );
}
