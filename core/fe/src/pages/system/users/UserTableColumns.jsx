import { PERMISSIONS } from '@scms/shared';
import { LockOutlined, UnlockOutlined } from '@ant-design/icons';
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
    <Flex align="center" justify="space-between" gap={8} style={{ minWidth: 160 }}>
      <Flex wrap gap={4} style={{ flex: 1, minWidth: 0 }}>
        {user.subjects?.length ? (
          user.subjects.map((s) => (
            <Tag key={s.id} color="blue" style={{ margin: 0 }}>
              {s.name}
            </Tag>
          ))
        ) : (
          <span style={{ color: 'var(--scms-muted)' }}>—</span>
        )}
      </Flex>
      {can(PERMISSIONS.USER_UPDATE) && (
        <Button
          size="small"
          type="link"
          style={{ padding: '0 4px', height: 'auto', lineHeight: '1.2', fontWeight: 600 }}
          aria-label={`Sửa chuyên môn của ${user.fullName}`}
          onClick={() => onEditSubjects(user)}
        >
          Sửa
        </Button>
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
 * Cột cho bảng tài khoản với định dạng responsive thông minh.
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
  { title: 'Họ tên', dataIndex: 'fullName', key: 'fullName', width: 220 },
  { title: 'Email', dataIndex: 'email', key: 'email', width: 220 },
  { title: 'SĐT', dataIndex: 'phone', key: 'phone', width: 130, render: (v) => v || '—' },
  {
    title: 'Vai trò',
    key: 'role',
    width: 170,
    render: (_v, user) => renderRoleCell(user, { currentUserId, can, roleOptions, onChangeRole }),
  },
  {
    title: 'Chuyên môn',
    key: 'subjects',
    width: 240,
    render: (_v, user) => renderSubjectsCell(user, can, onEditSubjects),
  },
  {
    title: 'Trạng thái',
    dataIndex: 'status',
    key: 'status',
    width: 120,
    render: (status) => <StatusTag value={status} meta={USER_STATUS_META} />,
  },
  {
    title: 'Tạo lúc',
    dataIndex: 'createdAt',
    key: 'createdAt',
    width: 160,
    render: formatDateTime,
  },
  {
    title: 'Thao tác',
    key: 'actions',
    width: 110,
    render: (_v, user) => renderActionsCell(user, { currentUserId, can, onToggleStatus }),
  },
];
