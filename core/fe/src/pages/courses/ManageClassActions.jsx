import { MoreOutlined } from '@ant-design/icons';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { App, Button, Dropdown, Popconfirm, Space } from 'antd';
import { generatePath, Link } from 'react-router';
import { PERMISSIONS as P } from '@scms/shared';
import { QUERY_KEYS, ROUTES } from '@/constants';
import { CLASS_STATUS } from '@/constants/classes';
import { usePermission } from '@/hooks/usePermission';
import { cancelClass } from '@/services/class.service';

/** Hủy theo quyền và giữ nguyên trang để người dùng xem trạng thái vừa cập nhật. */
export function ManageClassActions({ item, menu = false }) {
  const { can } = usePermission();
  const { message, modal } = App.useApp();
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
  const editPath = generatePath(ROUTES.MANAGE_CLASS_EDIT, { classId: String(item.id) });
  const title = `Hủy lớp ${item.name}?`;
  const description = 'Hệ thống sẽ cập nhật các buổi và thông báo cho học viên đã đăng ký.';
  if (menu) {
    const items = [
      can(P.CLASS_UPDATE) && { key: 'edit', label: <Link to={editPath}>Sửa lớp</Link> },
      can(P.CLASS_DELETE) && {
        key: 'cancel',
        label: 'Hủy lớp',
        danger: true,
        onClick: () =>
          modal.confirm({
            title,
            content: description,
            okText: 'Hủy lớp',
            cancelText: 'Giữ lớp',
            okButtonProps: { danger: true },
            onOk: () => cancel.mutateAsync().catch(() => {}),
          }),
      },
    ].filter(Boolean);
    if (!items.length) return null;
    return (
      <Dropdown menu={{ items }} trigger={['click']}>
        <Button
          type="text"
          aria-label="Thao tác quản lý lớp"
          icon={<MoreOutlined aria-hidden />}
          loading={cancel.isPending}
        />
      </Dropdown>
    );
  }

  return (
    <Space wrap>
      {can(P.CLASS_UPDATE) && <Link to={editPath}>Sửa lớp</Link>}
      {can(P.CLASS_DELETE) && (
        <Popconfirm
          title={title}
          description={description}
          okText="Hủy lớp"
          cancelText="Giữ lớp"
          okButtonProps={{ danger: true }}
          disabled={cancel.isPending}
          onConfirm={() => cancel.mutate()}
        >
          <Button danger loading={cancel.isPending}>
            Hủy lớp
          </Button>
        </Popconfirm>
      )}
    </Space>
  );
}
