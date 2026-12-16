import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, App, Form, Input, Modal } from 'antd';
import { useEffect } from 'react';
import { PageLoading } from '@/components/common/PageLoading';
import { QUERY_KEYS, VALIDATION } from '@/constants';
import * as permissionService from '@/services/permission.service';
import * as roleService from '@/services/role.service';
import {
  getApiAvailabilityNotice,
  getApiOperationErrorMessage,
  shouldRetryApiQuery,
} from '@/utils/apiAvailability';
import { PermissionMatrix } from './PermissionMatrix';

const MODAL_WIDTH = 1120;
const MODAL_STYLES = {
  body: { maxHeight: 'calc(100vh - 220px)', overflowY: 'auto', paddingRight: 8 },
};
const CODE_PATTERN = /^[A-Z][A-Z0-9_]{2,49}$/;

const normalizePayload = ({ code, name, description, permissionCodes = [] }, isEdit) => {
  const base = {
    name: name.trim(),
    description: description?.trim() ?? '',
    permissionCodes,
  };
  return isEdit ? base : { code: code.trim(), ...base };
};

const getModalTitle = ({ role, isEdit, readOnly }) => {
  if (readOnly) return `Ma trận quyền: ${role?.name ?? ''}`;
  return isEdit ? `Sửa vai trò: ${role.name}` : 'Tạo vai trò mới';
};

function PermissionsField({ query, disabled, value, onChange }) {
  if (query.isPending) return <PageLoading />;
  if (query.isError) {
    const notice = getApiAvailabilityNotice(query.error, 'Ma trận quyền');
    return (
      <Alert type={notice.type} showIcon title={notice.message} description={notice.description} />
    );
  }
  return (
    <PermissionMatrix
      groups={query.data?.data ?? []}
      disabled={disabled}
      value={value}
      onChange={onChange}
    />
  );
}

function RoleFields({ isEdit, readOnly, permissionsLocked, permissionsQuery }) {
  return (
    <>
      <Form.Item
        name="code"
        label="Mã vai trò"
        tooltip="IN_HOA, số, gạch dưới. Không đổi được sau khi tạo."
        rules={[
          { required: true, message: 'Nhập mã vai trò' },
          { pattern: CODE_PATTERN, message: 'VD: SALES_STAFF (3-50 ký tự in hoa)' },
        ]}
      >
        <Input disabled={isEdit || readOnly} placeholder="SALES_STAFF" />
      </Form.Item>
      <Form.Item
        name="name"
        label="Tên hiển thị"
        rules={[
          {
            required: true,
            whitespace: true,
            min: VALIDATION.NAME_MIN_LENGTH,
            max: VALIDATION.NAME_MAX_LENGTH,
            message: 'Nhập tên vai trò hợp lệ',
          },
        ]}
      >
        <Input placeholder="Nhân viên kinh doanh" maxLength={VALIDATION.NAME_MAX_LENGTH} />
      </Form.Item>
      <Form.Item
        name="description"
        label="Mô tả"
        rules={[{ max: VALIDATION.NAME_MAX_LENGTH, message: 'Mô tả tối đa 100 ký tự' }]}
      >
        <Input.TextArea rows={2} maxLength={VALIDATION.NAME_MAX_LENGTH} />
      </Form.Item>
      <Form.Item
        name="permissionCodes"
        label="Quyền"
        extra={permissionsLocked ? 'Vai trò Quản lý trung tâm luôn có tất cả quyền.' : undefined}
      >
        <PermissionsField query={permissionsQuery} disabled={readOnly || permissionsLocked} />
      </Form.Item>
    </>
  );
}

/**
 * Modal tạo / sửa / xem ma trận quyền của vai trò. role = null => tạo mới (S1-40, S1-41).
 * @param {{ open: boolean, role: object|null, readOnly?: boolean, onClose: () => void }} props
 */
export function RoleFormModal({ open, role, readOnly = false, onClose }) {
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const [form] = Form.useForm();
  const isEdit = Boolean(role);

  const permissionsQuery = useQuery({
    queryKey: QUERY_KEYS.PERMISSIONS,
    queryFn: permissionService.listPermissions,
    enabled: open,
    retry: shouldRetryApiQuery,
  });

  useEffect(() => {
    if (!open) return;
    form.setFieldsValue(role ?? { code: '', name: '', description: '', permissionCodes: [] });
  }, [open, role, form]);

  const saveMutation = useMutation({
    mutationFn: (values) => {
      const payload = normalizePayload(values, isEdit);
      return isEdit ? roleService.updateRole(role.id, payload) : roleService.createRole(payload);
    },
    onSuccess: ({ message: msg }) => {
      message.success(msg || (isEdit ? 'Đã cập nhật vai trò' : 'Đã tạo vai trò'));
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ROLES });
      onClose();
    },
    onError: (error) => {
      form.setFields(error.toFormFields());
      message.error(getApiOperationErrorMessage(error, 'lưu vai trò'));
    },
  });

  return (
    <Modal
      open={open}
      centered
      title={getModalTitle({ role, isEdit, readOnly })}
      width={MODAL_WIDTH}
      styles={MODAL_STYLES}
      okText="Lưu"
      cancelText={readOnly ? 'Đóng' : 'Hủy'}
      okButtonProps={readOnly ? { style: { display: 'none' } } : undefined}
      confirmLoading={saveMutation.isPending}
      onOk={form.submit}
      onCancel={onClose}
      forceRender
      destroyOnHidden
    >
      <Form form={form} layout="vertical" disabled={readOnly} onFinish={saveMutation.mutate}>
        <RoleFields
          isEdit={isEdit}
          readOnly={readOnly}
          permissionsLocked={role?.permissionsLocked}
          permissionsQuery={permissionsQuery}
        />
      </Form>
    </Modal>
  );
}
