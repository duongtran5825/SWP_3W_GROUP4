import { PERMISSIONS } from '@scms/shared';
import { EditOutlined, LockOutlined, UnlockOutlined } from '@ant-design/icons';
import { Button, Flex, Space, Tag } from 'antd';
import { StatusTag } from '@/components/common/StatusTag';
import { USER_STATUS, USER_STATUS_META } from '@/constants';
import { formatDateTime } from '@/utils/format';

import { RoleChangeSelect } from './RoleChangeSelect';

function renderRoleCell(user, ctx) {
  const { currentUserId, can, roleOptions, onChangeRole } = ctx;
  if (can(PERMISSIONS.USER_ASSIGN_ROLE) && user.id !== currentUserId) {
    return <RoleChangeSelect user={user} options={roleOptions} onChange={onChangeRole} />;
  }
  return user.role?.name ?? '—';
}

function renderSubjectsCell(user, can, onEditSubjects) {
  if (!user.canTeach) {
    return <span style={{ color: 'var(--scms-subtle)' }}>—</span>;
  }
  return (
    <Flex align="center" justify="space-between" gap={6} style={{ minWidth: 0, width: '100%' }}>
      <Flex wrap gap={4} style={{ flex: 1, minWidth: 0 }}>
        {user.subjects?.length ? (
          user.subjects.map((s) => (
            <Tag key={s.id} color="blue" style={{ margin: 0, fontSize: 11, paddingInline: 4 }}>
              {s.name}
            </Tag>
          ))
        ) : (
          <span style={{ color: 'var(--scms-muted)', fontSize: 12 }}>—</span>
        )}
      </Flex>
      {can(PERMISSIONS.USER_UPDATE) && (
        <Button
          size="small"
          icon={<EditOutlined />}
          aria-label={`Sửa chuyên môn của ${user.fullName}`}
          onClick={() => onEditSubjects(user)}
          style={{
            color: 'var(--scms-blue)',
            borderColor: 'var(--scms-blue-border)',
            backgroundColor: 'var(--scms-soft-blue)',
            borderRadius: '6px',
            flexShrink: 0,
          }}
        />
      )}
    </Flex>
  );
}

function renderActionsCell(user, ctx) {
  const { currentUserId, can, onToggleStatus } = ctx;
  const isActive = user.status === USER_STATUS.ACTIVE;
  if (!can(PERMISSIONS.USER_DELETE) || user.id === currentUserId) return null;
  return (
    <Space>
      <Button
        onClick={() => onToggleStatus(user)}
        size="small"
        danger={isActive}
        type={isActive ? 'default' : 'primary'}
        icon={isActive ? <LockOutlined /> : <UnlockOutlined />}
      >
        {isActive ? 'Khóa' : 'Mở khóa'}
      </Button>
    </Space>
  );
}

/**
 * Cột cho bảng tài khoản tự động khớp khung màn hình khi resize/zoom, ghim cột Thao tác cố định bên phải.
 * @param {{ can: (p: string) => boolean, currentUserId: number, roleOptions: { value: number, label: string }[], onChangeRole: (user, roleId) => void, onToggleStatus: (user) => void, onEditSubjects: (user) => void }} handlers
 */
export const getUserColumns = ({
  can,
  currentUserId,
  roleOptions,
  onChangeRole,
  onToggleStatus,
  onEditSubjects,
}) => [
  {
    title: 'Họ tên',
    dataIndex: 'fullName',
    key: 'fullName',
    width: 180,
    render: (v) => <span style={{ fontWeight: 600 }}>{v}</span>,
  },
  { title: 'Email', dataIndex: 'email', key: 'email', width: 210 },
  { title: 'SĐT', dataIndex: 'phone', key: 'phone', width: 120, render: (v) => v || '—' },
  {
    title: 'Vai trò',
    key: 'role',
    width: 150,
    render: (_v, user) => renderRoleCell(user, { currentUserId, can, roleOptions, onChangeRole }),
  },
  {
    title: 'Chuyên môn',
    key: 'subjects',
    width: 200,
    render: (_v, user) => renderSubjectsCell(user, can, onEditSubjects),
  },
  {
    title: 'Trạng thái',
    dataIndex: 'status',
    key: 'status',
    width: 110,
    render: (status) => <StatusTag value={status} meta={USER_STATUS_META} />,
  },
  {
    title: 'Tạo lúc',
    dataIndex: 'createdAt',
    key: 'createdAt',
    width: 140,
    render: formatDateTime,
  },
  {
    title: 'Thao tác',
    key: 'actions',
    width: 90,
    fixed: 'right',
    render: (_v, user) => renderActionsCell(user, { currentUserId, can, onToggleStatus }),
  },
];
