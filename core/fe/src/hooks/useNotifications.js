import { QUERY_KEYS, TABLE } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { useLiveScheduleQuery } from '@/hooks/useLiveScheduleQuery';
import * as notificationService from '@/services/notification.service';
import { shouldRetryApiQuery } from '@/utils/apiAvailability';

const DEFAULT_PARAMS = Object.freeze({
  page: TABLE.DEFAULT_PAGE,
  pageSize: TABLE.DEFAULT_PAGE_SIZE,
});

/** Chuông và tổng quan dùng chung query để tự cập nhật thông báo mới từ máy chủ. */
export const useNotifications = (params = DEFAULT_PARAMS) => {
  const { user } = useAuth();
  return useLiveScheduleQuery({
    queryKey: [...QUERY_KEYS.NOTIFICATIONS, user?.id, params],
    queryFn: () => notificationService.listNotifications(params),
    retry: shouldRetryApiQuery,
  });
};
