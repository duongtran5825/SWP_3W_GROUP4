import { PERMISSIONS } from '@scms/shared';
import { RegistrationDefault, RoleActions, RoleIdentity } from './RoleTableCells';

export function getRoleColumns({ can, onEdit, onDelete, onSetDefault }) {
  const editable = can(PERMISSIONS.ROLE_UPDATE);
  const deletable = can(PERMISSIONS.ROLE_DELETE);
  return [
    {
      title: 'Vai trò',
      key: 'role',
      width: '30%',
      className: 'scms-role-identity',
      render: (_, role) => <RoleIdentity role={role} />,
    },
    {
      title: 'Mô tả',
      dataIndex: 'description',
      className: 'scms-role-description',
      render: (description) => description || 'Chưa có mô tả',
    },
    {
      title: 'Đăng ký mới',
      key: 'registration',
      width: 202,
      align: 'center',
      className: 'scms-role-registration',
      render: (_, role) => (
        <RegistrationDefault role={role} onSetDefault={editable ? onSetDefault : null} />
      ),
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 156,
      align: 'right',
      hidden: !editable && !deletable,
      className: 'scms-role-controls',
      render: (_, role) => (
        <RoleActions
          role={role}
          onEdit={editable ? onEdit : null}
          onDelete={deletable ? onDelete : null}
        />
      ),
    },
  ];
}
