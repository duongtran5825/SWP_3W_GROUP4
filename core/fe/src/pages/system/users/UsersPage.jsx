import { PlusOutlined } from '@ant-design/icons';
import { PERMISSIONS } from '@scms/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, App, Button, Card, Table } from 'antd';
import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { PermissionGate } from '@/components/common/PermissionGate';
import { QUERY_KEYS } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { usePermission } from '@/hooks/usePermission';
import { useTableQuery } from '@/hooks/useTableQuery';
import * as roleService from '@/services/role.service';
import * as userService from '@/services/user.service';
import { getApiAvailabilityNotice, shouldRetryApiQuery } from '@/utils/apiAvailability';
import { UserFilters } from './UserFilters';
import { CoachSubjectsModal } from './CoachSubjectsModal';
import { UserFormModal } from './UserFormModal';
import { useUserLock } from './useUserLock';
import { getUserColumns } from './UserTableColumns';
import './usersPage.css';

function UsersTableCard({ query, columns, roleOptions, table, onCreate }) {
  const errorNotice = query.isError
    ? getApiAvailabilityNotice(query.error, 'Danh sách tài khoản')
    : null;
  return (
    <Card className="scms-data-card scms-users-panel">
      <div className="scms-users-panel__top">
        <PageHeader
          title="Tài khoản"
          subtitle="Quản lý tài khoản, phân vai trò và khóa hoặc mở khóa tài khoản."
          extra={
            <PermissionGate permission={PERMISSIONS.USER_CREATE}>
              <Button type="primary" icon={<PlusOutlined />} onClick={onCreate}>
                Tạo tài khoản
              </Button>
            </PermissionGate>
          }
        />
        <UserFilters roleOptions={roleOptions} onChange={table.setFilters} />
      </div>
      {errorNotice ? (
        <div style={{ padding: 24 }}>
          <Alert
            type={errorNotice.type}
            showIcon
            title={errorNotice.message}
            description={errorNotice.description}
            action={
              errorNotice.retryable && <Button onClick={() => query.refetch()}>Thử lại</Button>
            }
          />
        </div>
      ) : (
        <Table
          className="scms-user-table scms-data-table"
          rowKey="id"
          columns={columns}
          dataSource={query.data?.data ?? []}
          loading={query.isPending}
          pagination={table.paginationProps(query.data?.meta)}
          onChange={table.onTableChange}
          tableLayout="fixed"
        />
      )}
    </Card>
  );
}

/** Trang quản lý tài khoản: danh sách phân trang phía server, tạo nhân viên, khóa và đổi vai trò (S1-26, S1-27, S1-39). */
export default function UsersPage() {
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const { can } = usePermission();
  const { user: currentUser } = useAuth();
  const table = useTableQuery();
  const [createOpen, setCreateOpen] = useState(false);
  const [coach, setCoach] = useState(null);

  const usersQuery = useQuery({
    queryKey: [...QUERY_KEYS.USERS, table.params],
    queryFn: () => userService.listUsers(table.params),
    retry: shouldRetryApiQuery,
  });
  const rolesQuery = useQuery({
    queryKey: QUERY_KEYS.ROLES,
    queryFn: roleService.listRoles,
    enabled: can(PERMISSIONS.ROLE_READ),
    retry: shouldRetryApiQuery,
  });
  const roleOptions = useMemo(
    () => (rolesQuery.data?.data ?? []).map((role) => ({ value: role.id, label: role.name })),
    [rolesQuery.data],
  );

  const { mutate: changeRole } = useMutation({
    mutationFn: ({ user, roleId }) => userService.updateUserRole(user.id, roleId),
    onSuccess: ({ message: msg }) => {
      message.success(msg || 'Đã đổi vai trò tài khoản');
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.USERS });
    },
    onError: (error) => message.error(error.message),
  });
  const toggleStatus = useUserLock();

  const columns = useMemo(
    () =>
      getUserColumns({
        can,
        currentUserId: currentUser?.id,
        roleOptions,
        onChangeRole: (user, roleId) => changeRole({ user, roleId }),
        onToggleStatus: toggleStatus,
        onEditSubjects: setCoach,
      }),
    [can, currentUser?.id, roleOptions, changeRole, toggleStatus],
  );

  return (
    <>
      <UsersTableCard
        query={usersQuery}
        columns={columns}
        roleOptions={roleOptions}
        table={table}
        onCreate={() => setCreateOpen(true)}
      />
      <UserFormModal open={createOpen} onClose={() => setCreateOpen(false)} />
      {coach && <CoachSubjectsModal coach={coach} onClose={() => setCoach(null)} />}
    </>
  );
}
