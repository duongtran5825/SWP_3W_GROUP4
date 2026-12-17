import { useMutation, useQueryClient } from '@tanstack/react-query';
import { App } from 'antd';
import { createElement } from 'react';
import { useNavigate } from 'react-router';
import { QUERY_KEYS, ROUTES, USER_STATUS } from '@/constants';
import { getLockPreview } from '@/services/sprint3.service';
import { updateUserStatus } from '@/services/user.service';
import { UserLockImpact } from './UserLockImpact';

/** BR-1.15: xem tác động trước khi khóa; coach có lớp mở phải đổi người dạy (S3-42 UC-UM-09). */
export function useUserLock() {
  const { modal, message } = App.useApp();
  const client = useQueryClient();
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: ({ user, confirmed }) =>
      updateUserStatus(
        user.id,
        user.status === USER_STATUS.ACTIVE ? USER_STATUS.INACTIVE : USER_STATUS.ACTIVE,
        confirmed,
      ),
    onSuccess: ({ message: msg }) => {
      message.success(msg || 'Đã cập nhật tài khoản');
      client.invalidateQueries({ queryKey: QUERY_KEYS.USERS });
      client.invalidateQueries({ queryKey: QUERY_KEYS.SCHEDULE });
    },
    onError: (error) => message.error(error.message || 'Có lỗi xảy ra'),
  });

  return async (user) => {
    if (user.status !== USER_STATUS.ACTIVE) {
      modal.confirm({
        width: 480,
        title: 'Mở khóa tài khoản này?',
        content: `Tài khoản ${user.fullName} sẽ có thể đăng nhập lại vào hệ thống.`,
        okText: 'Mở khóa',
        cancelText: 'Hủy',
        onOk: () => mutation.mutateAsync({ user }),
      });
      return;
    }

    try {
      const { data } = await getLockPreview(user.id);
      if (data?.classes?.length) {
        modal.info({
          width: 580,
          title: 'Cần đổi HLV trước khi khóa',
          content: createElement(UserLockImpact, {
            impact: data,
            onManage: () => {
              modal.destroyAll();
              navigate(`${ROUTES.SCHEDULE}?tab=manage`);
            },
          }),
        });
        return;
      }

      modal.confirm({
        width: 580,
        title: data?.bookings?.length
          ? 'Khóa tài khoản và hủy đăng ký tương lai?'
          : 'Khóa tài khoản này?',
        okText: 'Xác nhận khóa',
        okButtonProps: { danger: true },
        cancelText: 'Hủy',
        content: createElement(UserLockImpact, { impact: data }),
        onOk: () => mutation.mutateAsync({ user, confirmed: true }),
      });
    } catch (error) {
      message.error(error.message || 'Không thể xem trước tác động khóa tài khoản');
    }
  };
}
