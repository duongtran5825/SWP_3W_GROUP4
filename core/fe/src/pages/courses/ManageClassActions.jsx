import { MoreOutlined, UserSwitchOutlined } from '@ant-design/icons';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { App, Button, Dropdown, Popconfirm, Space } from 'antd';
import { useState } from 'react';
import { generatePath, Link } from 'react-router';
import { PERMISSIONS as P } from '@scms/shared';
import { QUERY_KEYS, ROUTES } from '@/constants';
import { CLASS_STATUS } from '@/constants/classes';
import { usePermission } from '@/hooks/usePermission';
import { cancelClass } from '@/services/class.service';
import { CoachChangeModal } from './CoachChangeModal';

function useCancelClass(item) {
  const { message } = App.useApp();
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => cancelClass(item.id),
    onSuccess: async ({ message: confirmation }) => {
      message.success(confirmation || 'Đã hủy lớp');
      await client.invalidateQueries({ queryKey: QUERY_KEYS.CLASSES });
      void client.invalidateQueries({ queryKey: QUERY_KEYS.INVOICES });
    },
    onError: (error) => message.error(error.message),
  });
}

function ManageClassMenu({
  source,
  editPath,
  canUpdate,
  canDelete,
  cancel,
  setCoachOpen,
  title,
  description,
}) {
  const { modal } = App.useApp();
  const { can } = usePermission();
  const items = [
    can(P.CLASS_CREATE) && {
      key: 'copy',
      label: (
        <Link to={ROUTES.MANAGE_CLASS_NEW} state={{ copyFrom: source.id }}>
          Sao chép lớp
        </Link>
      ),
    },
    canUpdate && { key: 'edit', label: <Link to={editPath}>Sửa lớp</Link> },
    canUpdate && { key: 'change-coach', label: 'Đổi HLV', onClick: () => setCoachOpen(true) },
    canDelete && {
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

function ManageClassButtons({
  editPath,
  canUpdate,
  canDelete,
  cancel,
  setCoachOpen,
  title,
  description,
}) {
  return (
    <Space wrap>
      {canUpdate && <Link to={editPath}>Sửa lớp</Link>}
      {canUpdate && (
        <Button icon={<UserSwitchOutlined />} onClick={() => setCoachOpen(true)}>
          Đổi HLV
        </Button>
      )}
      {canDelete && (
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

/** Hủy theo quyền và giữ nguyên trang để người dùng xem trạng thái vừa cập nhật (Task S3-44 UC-CB-03). */
export function ManageClassActions({ item, menu = false }) {
  const { can } = usePermission();
  const [coachOpen, setCoachOpen] = useState(false);
  const cancel = useCancelClass(item);

  const editable = [CLASS_STATUS.OPEN, CLASS_STATUS.CLOSED].includes(item.status);
  if (!editable && !menu) return null;

  const editPath = generatePath(ROUTES.MANAGE_CLASS_EDIT, { classId: String(item.id) });
  const title = `Hủy lớp ${item.name}?`;
  const description = 'Hệ thống sẽ cập nhật các buổi và thông báo cho học viên đã đăng ký.';
  const props = {
    editPath,
    source: item,
    canUpdate: editable && can(P.CLASS_UPDATE),
    canDelete: editable && can(P.CLASS_DELETE),
    cancel,
    setCoachOpen,
    title,
    description,
  };

  return (
    <>
      {menu ? <ManageClassMenu {...props} /> : <ManageClassButtons {...props} />}
      {coachOpen && <CoachChangeModal item={item} onClose={() => setCoachOpen(false)} />}
    </>
  );
}
