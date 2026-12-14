import { App } from 'antd';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { http } from '@/services/http';
import { useAuth } from '@/hooks/useAuth';

export function useResource(path, params) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['operations', user.id, path, params],
    queryFn: () => http.get(path, { params }),
    enabled: Boolean(path),
  });
}

export function useSave(onDone, extraKeys = []) {
  const client = useQueryClient();
  const { message } = App.useApp();
  return useMutation({
    mutationFn: ({ method = 'post', path, values }) => http[method](path, values),
    onError: (error) => message.error(error.message),
    onSuccess: async (result) => {
      await Promise.all(
        [['operations'], ['notifications'], ...extraKeys].map((queryKey) =>
          client.invalidateQueries({ queryKey }),
        ),
      );
      message.success('Đã lưu thành công');
      onDone?.(result.data);
    },
  });
}
export const kinds = {
  PLAN: 'Kế hoạch tập luyện',
  HOMEWORK: 'Bài tập về nhà',
  NOTICE: 'Thông báo',
};
