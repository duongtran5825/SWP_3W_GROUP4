import { LockOutlined } from '@ant-design/icons';
import { Button, Form, Input } from 'antd';
import { VALIDATION } from '@/constants';

function PasswordConfirmation() {
  return (
    <Form.Item
      name="confirmPassword"
      label="Xác nhận mật khẩu"
      dependencies={['password']}
      rules={[
        { required: true, message: 'Nhập lại mật khẩu' },
        ({ getFieldValue }) => ({
          validator(_, value) {
            return !value || getFieldValue('password') === value
              ? Promise.resolve()
              : Promise.reject(new Error('Mật khẩu xác nhận chưa khớp'));
          },
        }),
      ]}
    >
      <Input.Password prefix={<LockOutlined />} autoComplete="new-password" />
    </Form.Item>
  );
}

export function ResetPasswordForm({ form, onSubmit, loading }) {
  const message = `Mật khẩu từ ${VALIDATION.PASSWORD_MIN_LENGTH} đến ${VALIDATION.PASSWORD_MAX_LENGTH} ký tự`;
  return (
    <Form form={form} layout="vertical" onFinish={onSubmit} disabled={loading}>
      <Form.Item
        name="password"
        label="Mật khẩu mới"
        rules={[
          {
            required: true,
            min: VALIDATION.PASSWORD_MIN_LENGTH,
            max: VALIDATION.PASSWORD_MAX_LENGTH,
            message,
          },
        ]}
      >
        <Input.Password prefix={<LockOutlined />} autoComplete="new-password" />
      </Form.Item>
      <PasswordConfirmation />
      <Button className="scms-auth-submit" type="primary" htmlType="submit" block loading={loading}>
        Lưu mật khẩu mới
      </Button>
    </Form>
  );
}
