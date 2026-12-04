import { QUERY_KEYS } from '@/constants';
import { SCHEDULE_UI } from '@/constants/schedule';
import { useLiveScheduleQuery } from '@/hooks/useLiveScheduleQuery';
import { useNotifications } from '@/hooks/useNotifications';
import { listClasses } from '@/services/class.service';
import * as dashboardService from '@/services/dashboard.service';
import { getMissingApiEndpoint, shouldRetryApiQuery } from '@/utils/apiAvailability';
import { vietnamInput, vietnamWeekStart } from '@/utils/schedule';
import {
  extractWeekSessionsFromClasses,
  getUpcomingSessions,
  resolveDashboardSchedule,
} from './dashboardData';

const fetchScheduleWithFallback = async (kind, weekStart, weekStartDate, weekEndDate) => {
  try {
    return await dashboardService.getSchedule(kind, { weekStart });
  } catch (error) {
    if (!getMissingApiEndpoint(error)) throw error;
    if (kind === 'management' || kind === 'teaching') {
      const classes = await listClasses({
        scope: 'management',
        pageSize: SCHEDULE_UI.OPTION_PAGE_SIZE,
      });
      return {
        data: extractWeekSessionsFromClasses(classes?.data, weekStartDate, weekEndDate),
      };
    }
    const openClasses = await listClasses({ pageSize: 1 });
    return {
      data: [],
      fallbackMode: 'open-classes',
      openClassCount: openClasses?.meta?.total ?? 0,
    };
  }
};

/** Tái sử dụng cache lịch/thông báo, dữ liệu cùng phạm vi và nhịp cập nhật với các trang chi tiết. */
export const useDashboardOverview = (can) => {
  const today = vietnamInput(new Date());
  const weekStartObj = vietnamWeekStart(today);
  const weekStart = weekStartObj.format(SCHEDULE_UI.DATE_PATTERN);
  const weekStartDate = weekStartObj.toDate();
  const weekEndDate = weekStartObj.add(SCHEDULE_UI.DAYS_PER_WEEK, 'day').toDate();
  const kind = resolveDashboardSchedule(can);

  const schedule = useLiveScheduleQuery({
    queryKey: [...QUERY_KEYS.SCHEDULE, 'week', kind, weekStart],
    queryFn: () => fetchScheduleWithFallback(kind, weekStart, weekStartDate, weekEndDate),
    enabled: Boolean(kind),
    retry: shouldRetryApiQuery,
  });

  const notifications = useNotifications();
  const upcoming = getUpcomingSessions(schedule.data?.data, today.toDate(), kind);

  return {
    today,
    kind,
    schedule,
    notifications,
    upcoming,
    fallbackMode: schedule.data?.fallbackMode ?? null,
    openClassCount: schedule.data?.openClassCount ?? null,
  };
};
