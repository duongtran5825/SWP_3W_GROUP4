import { useQuery } from '@tanstack/react-query';
import { Alert, Card, Statistic } from 'antd';
import { PERMISSIONS as P } from '@scms/shared';
import { INVOICE_CHANNEL, INVOICE_STATUS } from '@/constants';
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

function KpiCard({ title, query, value, currency }) {
  if (query.isError && getMissingApiEndpoint(query.error)) return null;
  return (
    <Card size="small" loading={query.isPending}>
      {query.isError ? (
        <Alert type="error" title={query.error.message} />
      ) : (
        <Statistic
          title={title}
          value={value(query.data)}
          formatter={currency ? (v) => formatCurrency(v) : undefined}
        />
      )}
    </Card>
  );
}

const useDashboardKpiQueries = (can) => {
  const today = vietnamInput(new Date());
  const filters = {
    from: today.startOf('month').format(SCHEDULE_UI.DATE_PATTERN),
    to: today.format(SCHEDULE_UI.DATE_PATTERN),
  };
  const personal = can(P.SCHEDULE_VIEW_OWN) && !can(P.CLASS_READ_ALL);
  const teachingOnly = can(P.SCHEDULE_VIEW_TEACHING) && !can(P.CLASS_READ_ALL);

  const own = useQuery({
    queryKey: ['own-course-profile'],
    queryFn: getOwnProfile,
    enabled: personal,
    retry: shouldRetryApiQuery,
  });
  const openClasses = useQuery({
    queryKey: ['classes', 'open-count-widget'],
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

/** Chỉ gọi API cho chỉ số có quyền; không suy luận bằng tên vai trò. */
export function DashboardWidgets() {
  const { can } = usePermission();
  const state = useDashboardKpiQueries(can);

  const widgets = [
    {
      key: 'own-courses',
      visible: state.personal,
      title: 'Khóa học đã đăng ký',
      query: state.own,
      value: (r) => r?.data?.activeCourseCount ?? 0,
    },
    {
      key: 'open-classes',
      visible: state.personal,
      title: 'Lớp đang mở đăng ký',
      query: state.openClasses,
      value: (r) => r?.meta?.total ?? 0,
    },
    {
      key: 'teaching-classes',
      visible: state.teachingOnly,
      title: 'Lớp đang phụ trách',
      query: state.managedClasses,
      value: (r) => r?.meta?.total ?? 0,
    },
    {
      key: 'all-classes',
      visible: can(P.CLASS_READ_ALL),
      title: 'Tổng số lớp quản lý',
      query: state.managedClasses,
      value: (r) => r?.meta?.total ?? 0,
    },
    {
      key: 'counter-invoices',
      visible: can(P.INVOICE_READ_ALL),
      title: 'Hóa đơn chờ thu tại quầy',
      query: state.invoices,
      value: (r) => r?.meta?.total ?? 0,
    },
    {
      key: 'active-members',
      visible: can(P.MEMBER_READ),
      title: 'Hội viên hoạt động',
      query: state.members,
      value: (r) => r?.data?.active ?? 0,
    },
    {
      key: 'enrolled-members',
      visible: can(P.MEMBER_READ),
      title: 'Hội viên đã đăng ký khóa',
      query: state.members,
      value: (r) => r?.data?.enrolled ?? 0,
    },
    {
      key: 'monthly-net',
      visible: can(P.REPORT_VIEW),
      title: 'Thực thu tháng này',
      query: state.report,
      value: (r) => r?.data?.net ?? 0,
      currency: true,
    },
    {
      key: 'open-reconciliations',
      visible: can(P.PAYMENT_RECONCILE),
      title: 'Phiếu đối soát đang mở',
      query: state.cases,
      value: (r) => r?.data?.open ?? 0,
    },
  ];

  return (
    <div className="scms-kpi-grid">
      {widgets
        .filter((item) => item.visible)
        .map(({ key, visible: _visible, ...props }) => (
          <KpiCard key={key} {...props} />
        ))}
    </div>
  );
}
