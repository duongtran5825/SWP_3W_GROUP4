import { useQuery } from '@tanstack/react-query';
import { Alert, Card, Statistic } from 'antd';
import { PERMISSIONS as P } from '@scms/shared';
import {
  AppstoreOutlined, AuditOutlined, BellOutlined, CalendarOutlined, ReadOutlined, TeamOutlined, WalletOutlined,
} from '@ant-design/icons';
import { ManagementTiles } from '@/components/common/ManagementTiles';
import { INVOICE_CHANNEL, INVOICE_STATUS, QUERY_KEYS } from '@/constants';
import { SCHEDULE_UI } from '@/constants/schedule';
import { usePermission } from '@/hooks/usePermission';
import { listClasses } from '@/services/class.service';
import {
  getMemberSummary,
  getReconciliationSummary,
  getReport,
} from '@/services/dashboard.service';
import { getOwnProfile } from '@/services/member.service';
import { listInvoices } from '@/services/payment.service';
import { getMissingApiEndpoint, shouldRetryApiQuery } from '@/utils/apiAvailability';
import { formatCurrency } from '@/utils/format';
import { vietnamInput } from '@/utils/schedule';

function KpiCard({ title, query, value, currency, Icon, tone }) {
  if (query.isError && getMissingApiEndpoint(query.error)) return null;
  return (
    <Card size="small" className="scms-dashboard-kpi" data-tone={tone} loading={query.isPending}>
      {query.isError ? (
        <Alert type="error" title={query.error.message} />
      ) : (
        <div className="scms-dashboard-kpi__content">
          <Statistic title={title} value={value(query.data)}
            formatter={currency ? (v) => formatCurrency(v) : undefined} />
          <span className="scms-dashboard-kpi__icon"><Icon aria-hidden /></span>
        </div>
      )}
    </Card>
  );
}

const useDashboardKpiQueries = (can, userId) => {
  const today = vietnamInput(new Date());
  const datePattern = SCHEDULE_UI.DATE_PATTERN;
  const filters = { from: today.startOf('month').format(datePattern), to: today.format(datePattern) };
  const personal = can(P.SCHEDULE_VIEW_OWN) && !can(P.CLASS_READ_ALL);
  const teachingOnly = can(P.SCHEDULE_VIEW_TEACHING) && !can(P.CLASS_READ_ALL);

  const own = useQuery({
    queryKey: [...QUERY_KEYS.MEMBERS, 'me', userId],
    queryFn: getOwnProfile,
    enabled: personal,
    retry: shouldRetryApiQuery,
  });
  const openClasses = useQuery({
    queryKey: [...QUERY_KEYS.CLASSES, 'open-count-widget', userId],
    queryFn: () => listClasses({ pageSize: 1 }),
    enabled: personal,
    retry: shouldRetryApiQuery,
  });
  const managedClasses = useQuery({
    queryKey: ['classes', 'management-count-widget', teachingOnly ? 'teaching' : 'all'],
    queryFn: () => listClasses({ scope: 'management', pageSize: 1 }),
    enabled: can(P.CLASS_READ_ALL) || teachingOnly,
    retry: shouldRetryApiQuery,
  });
  const invoices = useQuery({
    queryKey: ['invoices', 'pending-widget'],
    queryFn: () =>
      listInvoices({
        status: INVOICE_STATUS.PENDING,
        channel: INVOICE_CHANNEL.COUNTER,
        pageSize: 1,
      }),
    enabled: can(P.INVOICE_READ_ALL),
    retry: shouldRetryApiQuery,
  });
  const members = useQuery({
    queryKey: ['members', 'active-widget'],
    queryFn: getMemberSummary,
    enabled: can(P.MEMBER_READ),
    retry: shouldRetryApiQuery,
  });
  const report = useQuery({
    queryKey: ['reports', filters],
    queryFn: () => getReport(filters),
    enabled: can(P.REPORT_VIEW),
    retry: shouldRetryApiQuery,
  });
  const cases = useQuery({
    queryKey: ['reconciliation-summary'],
    queryFn: getReconciliationSummary,
    enabled: can(P.PAYMENT_RECONCILE),
    retry: shouldRetryApiQuery,
  });

  return {
    personal,
    teachingOnly,
    own,
    openClasses,
    managedClasses,
    invoices,
    members,
    report,
    cases,
  };
};

function MemberStats({ state, overview }) {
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

/** Chỉ gọi API cho chỉ số có quyền; không suy luận bằng tên vai trò. */
export function DashboardWidgets({ overview, userId }) {
  const { can } = usePermission();
  const state = useDashboardKpiQueries(can, userId);

  const widgets = [
    {
      key: 'teaching-classes',
      visible: state.teachingOnly,
      title: 'Lớp đang phụ trách',
      Icon: AppstoreOutlined, tone: 'blue',
      query: state.managedClasses,
      value: (r) => r?.meta?.total ?? 0,
    },
    {
      key: 'all-classes',
      visible: can(P.CLASS_READ_ALL),
      title: 'Tổng số lớp quản lý',
      Icon: AppstoreOutlined, tone: 'blue',
      query: state.managedClasses,
      value: (r) => r?.meta?.total ?? 0,
    },
    {
      key: 'counter-invoices',
      visible: can(P.INVOICE_READ_ALL),
      title: 'Hóa đơn chờ thu tại quầy',
      Icon: WalletOutlined, tone: 'orange',
      query: state.invoices,
      value: (r) => r?.meta?.total ?? 0,
    },
    {
      key: 'active-members',
      visible: can(P.MEMBER_READ),
      title: 'Hội viên hoạt động',
      Icon: TeamOutlined, tone: 'green',
      query: state.members,
      value: (r) => r?.data?.active ?? 0,
    },
    {
      key: 'enrolled-members',
      visible: can(P.MEMBER_READ),
      title: 'Hội viên đã đăng ký khóa',
      Icon: ReadOutlined, tone: 'purple',
      query: state.members,
      value: (r) => r?.data?.enrolled ?? 0,
    },
    {
      key: 'monthly-net',
      visible: can(P.REPORT_VIEW),
      title: 'Thực thu tháng này',
      Icon: WalletOutlined, tone: 'green',
      query: state.report,
      value: (r) => r?.data?.net ?? 0,
      currency: true,
    },
    {
      key: 'open-reconciliations',
      visible: can(P.PAYMENT_RECONCILE),
      title: 'Phiếu đối soát đang mở',
      Icon: AuditOutlined, tone: 'blue',
      query: state.cases,
      value: (r) => r?.data?.open ?? 0,
    },
  ];

  return (
    <>
      {state.personal && <MemberStats state={state} overview={overview} />}
      <div className="scms-kpi-grid">
        {widgets
          .filter((item) => item.visible)
          .map(({ key, visible: _visible, ...props }) => (
            <KpiCard key={key} {...props} />
          ))}
      </div>
    </>
  );
}
