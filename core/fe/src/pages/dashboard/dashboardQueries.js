import { useQuery } from '@tanstack/react-query';
import { PERMISSIONS as P } from '@scms/shared';
import { INVOICE_CHANNEL, INVOICE_STATUS, QUERY_KEYS } from '@/constants';
import { SCHEDULE_UI } from '@/constants/schedule';
import { listClasses } from '@/services/class.service';
import {
  getMemberSummary,
  getReconciliationSummary,
  getReport,
} from '@/services/dashboard.service';
import { getOwnProfile } from '@/services/member.service';
import { listInvoices } from '@/services/payment.service';
import { shouldRetryApiQuery } from '@/utils/apiAvailability';
import { vietnamInput } from '@/utils/schedule';

function usePersonalQueries(userId, enabled) {
  const own = useQuery({
    queryKey: [...QUERY_KEYS.MEMBERS, 'me', userId],
    queryFn: getOwnProfile,
    enabled,
    retry: shouldRetryApiQuery,
  });
  const openClasses = useQuery({
    queryKey: [...QUERY_KEYS.CLASSES, 'open-count-widget', userId],
    queryFn: () => listClasses({ pageSize: 1 }),
    enabled,
    retry: shouldRetryApiQuery,
  });

  return { own, openClasses };
}

function useManagedClassesQuery(can, teachingOnly) {
  return useQuery({
    queryKey: ['classes', 'management-count-widget', teachingOnly ? 'teaching' : 'all'],
    queryFn: () => listClasses({ scope: 'management', pageSize: 1 }),
    enabled: can(P.CLASS_READ_ALL) || teachingOnly,
    retry: shouldRetryApiQuery,
  });
}

function useCounterInvoicesQuery(enabled) {
  return useQuery({
    queryKey: ['invoices', 'pending-widget'],
    queryFn: () =>
      listInvoices({
        status: INVOICE_STATUS.PENDING,
        channel: INVOICE_CHANNEL.COUNTER,
        pageSize: 1,
      }),
    enabled,
    retry: shouldRetryApiQuery,
  });
}

function useMemberSummaryQuery(enabled) {
  return useQuery({
    queryKey: ['members', 'active-widget'],
    queryFn: getMemberSummary,
    enabled,
    retry: shouldRetryApiQuery,
  });
}

function useReportSummaryQuery(filters, enabled) {
  return useQuery({
    queryKey: ['reports', filters],
    queryFn: () => getReport(filters),
    enabled,
    retry: shouldRetryApiQuery,
  });
}

function useReconciliationSummaryQuery(enabled) {
  return useQuery({
    queryKey: ['reconciliation-summary'],
    queryFn: getReconciliationSummary,
    enabled,
    retry: shouldRetryApiQuery,
  });
}

export function useDashboardKpiQueries(can, userId) {
  const today = vietnamInput(new Date());
  const datePattern = SCHEDULE_UI.DATE_PATTERN;
  const filters = {
    from: today.startOf('month').format(datePattern),
    to: today.format(datePattern),
  };
  const personal = can(P.SCHEDULE_VIEW_OWN) && !can(P.CLASS_READ_ALL);
  const teachingOnly = can(P.SCHEDULE_VIEW_TEACHING) && !can(P.CLASS_READ_ALL);
  const { own, openClasses } = usePersonalQueries(userId, personal);
  const managedClasses = useManagedClassesQuery(can, teachingOnly);
  const invoices = useCounterInvoicesQuery(can(P.INVOICE_READ_ALL));
  const members = useMemberSummaryQuery(can(P.MEMBER_READ));
  const report = useReportSummaryQuery(filters, can(P.REPORT_VIEW));
  const cases = useReconciliationSummaryQuery(can(P.PAYMENT_RECONCILE));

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
}
