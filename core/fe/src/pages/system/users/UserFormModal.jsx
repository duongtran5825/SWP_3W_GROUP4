import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { App, Form, Input, Modal, Select } from 'antd';
import { QUERY_KEYS, VALIDATION } from '@/constants';
import * as roleService from '@/services/role.service';
import * as userService from '@/services/user.service';
import { getApiOperationErrorMessage } from '@/utils/apiAvailability';

const normalizeCreatePayload = ({ phone, fullName, email, ...rest }) => ({
  ...rest,
  fullName: fullName.trim(),
  email: email.trim(),
  ...(phone?.trim() ? { phone: phone.trim() } : {}),
});

function UserFormFields({ roleOptions, rolesLoading }) {
  return (
    <>
      <Form.Item
        name="fullName"
        label="Họ tên"
        rules={[
          {
            required: true,
            whitespace: true,
            min: VALIDATION.NAME_MIN_LENGTH,
            max: VALIDATION.NAME_MAX_LENGTH,
            message: `Nhập họ tên (${VALIDATION.NAME_MIN_LENGTH}-${VALIDATION.NAME_MAX_LENGTH} ký tự)`,
          },
        ]}
      >
        <Input maxLength={VALIDATION.NAME_MAX_LENGTH} />
      </Form.Item>
      <Form.Item
        name="email"
        label="Email"
        rules={[
          { required: true, message: 'Nhập email' },
          { type: 'email', message: 'Email không hợp lệ' },
        ]}
      >
        <Input />
      </Form.Item>
      <Form.Item
        name="phone"
        label="Số điện thoại"
        rules={[{ pattern: VALIDATION.PHONE_PATTERN, message: 'Số điện thoại không hợp lệ' }]}
      >
        <Input />
      </Form.Item>
      <Form.Item
        name="password"
        label="Mật khẩu"
        rules={[
          {
            required: true,
            min: VALIDATION.PASSWORD_MIN_LENGTH,
            message: `Tối thiểu ${VALIDATION.PASSWORD_MIN_LENGTH} ký tự`,
          },
          { max: VALIDATION.PASSWORD_MAX_LENGTH, message: 'Mật khẩu vượt quá độ dài cho phép' },
        ]}
      >
        <Input.Password />
      </Form.Item>
      <Form.Item
        name="roleId"
        label="Vai trò"
        rules={[{ required: true, message: 'Chọn vai trò' }]}
      >
        <Select options={roleOptions} loading={rolesLoading} placeholder="Chọn vai trò" />
      </Form.Item>
    </>
  );
}

/**
 * Modal tạo tài khoản nhân viên (S1-27).
 * @param {{ open: boolean, onClose: () => void }} props
 */
export function UserFormModal({ open, onClose }) {
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const [form] = Form.useForm();

  const rolesQuery = useQuery({
    queryKey: QUERY_KEYS.ROLES,
    queryFn: roleService.listRoles,
    enabled: open,
  });
  const roleOptions = (rolesQuery.data?.data ?? []).map((role) => ({
    value: role.id,
    label: role.name,
  }));

  const createMutation = useMutation({
    mutationFn: (values) => userService.createUser(normalizeCreatePayload(values)),
    onSuccess: ({ message: msg }) => {
      message.success(msg || 'Tạo tài khoản thành công');
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.USERS });
      form.resetFields();
      onClose();
    },
    onError: (error) => {
      form.setFields(error.toFormFields());
      message.error(getApiOperationErrorMessage(error, 'tạo tài khoản'));
    },
  });

  return (
    <Modal
      open={open}
      centered
      title="Tạo tài khoản"
      okText="Tạo"
      cancelText="Hủy"
      confirmLoading={createMutation.isPending}
      forceRender
      onOk={form.submit}
      onCancel={onClose}
      destroyOnHidden
    >
      <Form form={form} layout="vertical" onFinish={createMutation.mutate}>
        <UserFormFields roleOptions={roleOptions} rolesLoading={rolesQuery.isPending} />
      </Form>
    </Modal>
  );
}
