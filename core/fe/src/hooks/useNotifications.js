import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { HTTP_STATUS, QUERY_KEYS, TABLE } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import * as notificationService from '@/services/notification.service';
import { shouldRetryApiQuery } from '@/utils/apiAvailability';

const REFRESH_MS = 10_000;
const RECOVERY_MS = 30_000;
const RATE_LIMIT_BACKOFF_MS = 60_000;
const DEFAULT_PARAMS = Object.freeze({
  page: TABLE.DEFAULT_PAGE,
  pageSize: TABLE.DEFAULT_PAGE_SIZE,
});

/** Chuông và trang dùng chung query để tự cập nhật thông báo mới từ máy chủ. */
export const useNotifications = (params = DEFAULT_PARAMS) => {
  const { user } = useAuth();
  return useQuery({
    queryKey: [...QUERY_KEYS.NOTIFICATIONS, user?.id, params],
    queryFn: () => notificationService.listNotifications(params),
    enabled: Boolean(user?.id),
    staleTime: 0,
    refetchOnWindowFocus: 'always',
    refetchOnReconnect: 'always',
    refetchInterval: ({ state }) => {
      if (!state.error) return REFRESH_MS;
      if (state.error.status === HTTP_STATUS.TOO_MANY_REQUESTS) return RATE_LIMIT_BACKOFF_MS;
      return shouldRetryApiQuery(0, state.error) ? RECOVERY_MS : false;
    },
    retry: shouldRetryApiQuery,
  });
};

const markManyWithFallback = async (ids) => {
  const uniqueIds = [...new Set(ids)];
  try {
    await notificationService.markNotificationsRead(uniqueIds);
    return uniqueIds.map((id) => ({ id, error: null }));
  } catch {
    const settled = await Promise.allSettled(
      uniqueIds.map(notificationService.markNotificationRead),
    );
    return settled.map((result, index) => ({
      id: uniqueIds[index],
      error: result.status === 'rejected' ? result.reason : null,
    }));
  }
};

/** Giữ các mục đọc thất bại để retry; chỉ invalidate sau kết quả từ server. */
export const useNotificationReadActions = (onError) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [failedResults, setFailedResults] = useState([]);
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: [...QUERY_KEYS.NOTIFICATIONS, user?.id] });
  const mutation = useMutation({
    mutationFn: notificationService.markNotificationRead,
    onError,
    onSuccess: ({ data }) => {
      setFailedResults((results) => results.filter((item) => item.id !== data.id));
      return invalidate();
    },
  });
  const bulkMutation = useMutation({
    mutationFn: markManyWithFallback,
    onSuccess: (results) => {
      const attemptedIds = results.map((item) => item.id);
      setFailedResults((previous) => [
        ...previous.filter((item) => !attemptedIds.includes(item.id)),
        ...results.filter((item) => item.error),
      ]);
      return invalidate();
    },
  });
  return { mutation, bulkMutation, failedResults };
};
