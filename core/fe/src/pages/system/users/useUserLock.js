import { useMutation, useQueryClient } from '@tanstack/react-query';
import { App } from 'antd';
import { QUERY_KEYS, USER_STATUS } from '@/constants';
import { updateUserStatus } from '@/services/user.service';
import { getApiOperationErrorMessage } from '@/utils/apiAvailability';

/** Khóa hoặc mở khóa tài khoản qua PATCH /users/:id/status (S1-39). */
export function useUserLock() {
  const { modal, message } = App.useApp();
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: ({ user, nextStatus }) => updateUserStatus(user.id, nextStatus),
    onSuccess: ({ message: msg }) => {
      message.success(msg || 'Đã cập nhật trạng thái tài khoản');
      client.invalidateQueries({ queryKey: QUERY_KEYS.USERS });
    },
    onError: (error) => message.error(getApiOperationErrorMessage(error, 'cập nhật trạng thái')),
  });

  return (user) => {
    const isActive = user.status === USER_STATUS.ACTIVE;
    const nextStatus = isActive ? USER_STATUS.INACTIVE : USER_STATUS.ACTIVE;
    modal.confirm({
      title: isActive ? 'Khóa tài khoản này?' : 'Mở khóa tài khoản này?',
      content: isActive
        ? `Tài khoản ${user.fullName} sẽ không thể đăng nhập cho tới khi được mở khóa.`
        : `Tài khoản ${user.fullName} sẽ có thể đăng nhập lại vào hệ thống.`,
      okText: isActive ? 'Xác nhận khóa' : 'Mở khóa',
      okButtonProps: { danger: isActive },
      cancelText: 'Hủy',
      onOk: () => mutation.mutateAsync({ user, nextStatus }),
    });
  };
}
