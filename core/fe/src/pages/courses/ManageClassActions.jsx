import { useMutation, useQueryClient } from '@tanstack/react-query';
import { App, Button, Popconfirm, Space } from 'antd';
import { generatePath, Link } from 'react-router';
import { PERMISSIONS as P } from '@scms/shared';
import { QUERY_KEYS, ROUTES } from '@/constants';
import { CLASS_STATUS } from '@/constants/classes';
import { usePermission } from '@/hooks/usePermission';
import { cancelClass } from '@/services/class.service';

/** Hủy theo quyền và giữ nguyên trang để người dùng xem trạng thái vừa cập nhật. */
export function ManageClassActions({ item, compact = false }) {
  const { can } = usePermission();
  const { message } = App.useApp();
  const client = useQueryClient();
  const cancel = useMutation({
    mutationFn: () => cancelClass(item.id),
    onSuccess: async ({ message: confirmation }) => {
      message.success(confirmation || 'Đã hủy lớp');
      await client.invalidateQueries({ queryKey: QUERY_KEYS.CLASSES });
      void client.invalidateQueries({ queryKey: QUERY_KEYS.INVOICES });
    },
    onError: (error) => message.error(error.message),
  });
  if (![CLASS_STATUS.OPEN, CLASS_STATUS.CLOSED].includes(item.status)) return null;

  return (
    <Space wrap>
      {can(P.CLASS_UPDATE) && (
        <Link to={generatePath(ROUTES.MANAGE_CLASS_EDIT, { classId: String(item.id) })}>
          Sửa lớp
        </Link>
      )}
      {can(P.CLASS_DELETE) && (
        <Popconfirm
          title={`Hủy lớp ${item.name}?`}
          description="Hệ thống sẽ cập nhật các buổi và thông báo cho học viên đã đăng ký."
          okText="Hủy lớp"
          cancelText="Giữ lớp"
          okButtonProps={{ danger: true }}
          disabled={cancel.isPending}
          onConfirm={() => cancel.mutate()}
        >
          <Button size={compact ? 'small' : 'middle'} danger loading={cancel.isPending}>
            Hủy lớp
          </Button>
        </Popconfirm>
      )}
    </Space>
  );
}
