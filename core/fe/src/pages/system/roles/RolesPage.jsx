import { PlusOutlined } from '@ant-design/icons';
import { PERMISSIONS } from '@scms/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, App, Button, Card, Table } from 'antd';
import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { PermissionGate } from '@/components/common/PermissionGate';
import { QUERY_KEYS } from '@/constants';
import { usePermission } from '@/hooks/usePermission';
import * as roleService from '@/services/role.service';
import {
  getApiAvailabilityNotice,
  getApiOperationErrorMessage,
  shouldRetryApiQuery,
} from '@/utils/apiAvailability';
import { RoleFormModal } from './RoleFormModal';
import { getRoleColumns } from './RoleTableColumns';

function RolesTableCard({ query, columns }) {
  const errorNotice = query.isError
    ? getApiAvailabilityNotice(query.error, 'Danh sách vai trò')
    : null;
  return (
    <Card className="scms-data-card">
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
          className="scms-data-table"
          rowKey="id"
          columns={columns}
          dataSource={query.data?.data ?? []}
          loading={query.isPending}
          pagination={false}
          scroll={{ x: true }}
        />
      )}
    </Card>
  );
}

/** Trang quản lý vai trò & ma trận phân quyền RBAC động (S1-40, S1-41, S1-42). */
export default function RolesPage() {
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const { can } = usePermission();
  const [modal, setModal] = useState({ open: false, role: null, readOnly: false });

  const rolesQuery = useQuery({
    queryKey: QUERY_KEYS.ROLES,
    queryFn: roleService.listRoles,
    retry: shouldRetryApiQuery,
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ROLES });

  const deleteMutation = useMutation({
    mutationFn: (role) => roleService.deleteRole(role.id),
    onSuccess: () => {
      message.success('Đã xóa vai trò');
      refresh();
    },
    onError: (error) => message.error(getApiOperationErrorMessage(error, 'xóa vai trò')),
  });

  const setDefaultMutation = useMutation({
    mutationFn: (role) => roleService.setDefaultRole(role.id),
    onSuccess: ({ message: msg }) => {
      message.success(msg || 'Đã đặt vai trò mặc định');
      refresh();
    },
    onError: (error) => message.error(getApiOperationErrorMessage(error, 'đặt vai trò mặc định')),
  });

  const columns = useMemo(
    () =>
      getRoleColumns({
        can,
        onEdit: (role, readOnly = false) => setModal({ open: true, role, readOnly }),
        onDelete: deleteMutation.mutate,
        onSetDefault: setDefaultMutation.mutate,
      }),
    [can, deleteMutation.mutate, setDefaultMutation.mutate],
  );

  return (
    <>
      <PageHeader
        title="Vai trò & phân quyền"
        subtitle="Tạo vai trò và gán quyền; thay đổi có hiệu lực ngay, không cần đăng nhập lại"
        extra={
          <PermissionGate permission={PERMISSIONS.ROLE_CREATE}>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setModal({ open: true, role: null, readOnly: false })}
            >
              Thêm vai trò
            </Button>
          </PermissionGate>
        }
      />
      <RolesTableCard query={rolesQuery} columns={columns} />
      <RoleFormModal
        open={modal.open}
        role={modal.role}
        readOnly={modal.readOnly}
        onClose={() => setModal({ open: false, role: null, readOnly: false })}
      />
    </>
  );
}
