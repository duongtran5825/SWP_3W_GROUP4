import { PERMISSIONS } from '@scms/shared';
import { LockOutlined, UnlockOutlined } from '@ant-design/icons';
import { Button, Flex, Tag } from 'antd';
import { StatusTag } from '@/components/common/StatusTag';
import { USER_STATUS, USER_STATUS_META } from '@/constants';
import { formatDateTime } from '@/utils/format';

import { RoleChangeSelect } from './RoleChangeSelect';

const identityColumn = {
  title: 'Tài khoản',
  key: 'identity',
  width: '30%',
  className: 'scms-users-identity-cell',
  render: (_value, user) => (
    <div className="scms-users-cell-stack">
      <strong>{user.fullName}</strong>
      {user.email && <span className="scms-users-secondary">{user.email}</span>}
      {user.phone && <span className="scms-users-secondary">{user.phone}</span>}
    </div>
  ),
};

const statusColumn = {
  title: 'Trạng thái / Ngày tạo',
  key: 'status',
  width: '18%',
  onCell: () => ({ 'data-label': 'Trạng thái / Ngày tạo' }),
  render: (_value, user) => (
    <div className="scms-users-cell-stack">
      <StatusTag value={user.status} meta={USER_STATUS_META} />
      <span className="scms-users-secondary">{formatDateTime(user.createdAt)}</span>
    </div>
  ),
};

/**
 * Cột cho bảng tài khoản.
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
  identityColumn,
  {
    title: 'Vai trò',
    key: 'role',
    width: '19%',
    onCell: () => ({ 'data-label': 'Vai trò' }),
    render: (_v, user) =>
      can(PERMISSIONS.USER_ASSIGN_ROLE) && user.id !== currentUserId ? (
        <RoleChangeSelect user={user} options={roleOptions} onChange={onChangeRole} />
      ) : (
        (user.role?.name ?? '—')
      ),
  },
  {
    title: 'Chuyên môn',
    key: 'subjects',
    width: '19%',
    onCell: () => ({ 'data-label': 'Chuyên môn' }),
    render: (_v, user) =>
      user.canTeach ? (
        <Flex wrap align="center" gap="small" className="scms-users-subjects">
          {user.subjects?.length ? user.subjects.map((s) => <Tag key={s.id}>{s.name}</Tag>) : '—'}
          {can(PERMISSIONS.USER_UPDATE) && (
            <Button
              size="small"
              type="link"
              aria-label={`Sửa chuyên môn của ${user.fullName}`}
              onClick={() => onEditSubjects(user)}
            >
              Sửa
            </Button>
          )}
        </Flex>
      ) : (
        '—'
      ),
  },
  statusColumn,
  {
    title: 'Thao tác',
    key: 'actions',
    width: '14%',
    align: 'right',
    className: 'scms-users-actions-cell',
    render: (_v, user) => {
      if (!can(PERMISSIONS.USER_DELETE) || user.id === currentUserId) return null;
      const isActive = user.status === USER_STATUS.ACTIVE;
      return (
        <Button
          onClick={() => onToggleStatus(user)}
          size="small"
          danger={isActive}
          type={isActive ? 'default' : 'primary'}
          icon={isActive ? <LockOutlined /> : <UnlockOutlined />}
        >
          {isActive ? 'Khóa' : 'Mở khóa'}
        </Button>
      );
    },
  },
];
