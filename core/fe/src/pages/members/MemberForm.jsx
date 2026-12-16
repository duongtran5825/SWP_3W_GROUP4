import { Alert, Form, Input, Modal } from 'antd';
import { DuplicateMembers } from './DuplicateMembers';
import { VALIDATION } from '@/constants';
import './memberForm.css';

function PasswordField() {
  return (
    <Form.Item
      name="password"
      label="Mật khẩu"
      rules={[
        {
          required: true,
          min: VALIDATION.PASSWORD_MIN_LENGTH,
          max: VALIDATION.PASSWORD_MAX_LENGTH,
          message: 'Nhập mật khẩu hợp lệ',
        },
      ]}
    >
      <Input.Password autoComplete="new-password" />
    </Form.Item>
  );
}

/** Form dùng cùng contract cho đăng ký tại quầy và sửa hồ sơ. */
export function MemberForm({ member, mutation, onClose, onOpenDuplicate }) {
  const [form] = Form.useForm();
  const editing = Boolean(member.id);
  const duplicates = mutation.error?.details?.duplicates;

  return (
    <Modal
      className="scms-member-form-modal"
      open
      title={editing ? 'Cập nhật hội viên' : 'Đăng ký hội viên tại quầy'}
      okText={editing ? 'Lưu thay đổi' : 'Tạo hội viên'}
      cancelText="Hủy"
      confirmLoading={mutation.isPending}
      onOk={() => form.submit()}
      onCancel={() => !mutation.isPending && onClose()}
      closable={!mutation.isPending}
      mask={{ closable: !mutation.isPending }}
    >
      <DuplicateMembers members={duplicates} onOpen={onOpenDuplicate} />
      <Form
        className="scms-member-form"
        form={form}
        layout="vertical"
        initialValues={member}
        disabled={mutation.isPending}
        onFinish={(values) =>
          mutation.mutate({
            id: member.id,
            values: {
              fullName: values.fullName.trim(),
              ...(values.email?.trim() ? { email: values.email.trim() } : {}),
              ...(values.phone?.trim() ? { phone: values.phone.trim() } : {}),
              ...(!editing ? { password: values.password } : {}),
            },
          })
        }
      >
        <Form.Item
          name="fullName"
          label="Họ và tên"
          rules={[
            {
              required: true,
              whitespace: true,
              min: VALIDATION.NAME_MIN_LENGTH,
              max: VALIDATION.NAME_MAX_LENGTH,
              message: 'Nhập họ tên hợp lệ',
            },
          ]}
        >
          <Input autoComplete="name" />
        </Form.Item>
        <Form.Item
          name="phone"
          label="Số điện thoại"
          rules={[
            {
              required: !editing,
              pattern: VALIDATION.PHONE_PATTERN,
              message: 'Nhập số điện thoại hợp lệ',
            },
          ]}
        >
          <Input autoComplete="tel" inputMode="tel" />
        </Form.Item>
        <Form.Item
          name="email"
          label="Email (không bắt buộc)"
          rules={[{ type: 'email', message: 'Nhập email hợp lệ' }]}
        >
          <Input autoComplete="email" />
        </Form.Item>
        {!editing && <PasswordField />}
        {mutation.error && !duplicates && (
          <Alert type="error" showIcon title={mutation.error.message} />
        )}
      </Form>
    </Modal>
  );
}
