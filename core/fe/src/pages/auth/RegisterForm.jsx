import { LockOutlined, MailOutlined, PhoneOutlined, UserOutlined } from '@ant-design/icons';
import { Button, Form, Input, Typography } from 'antd';
import { Link } from 'react-router';
import { ROUTES, VALIDATION } from '@/constants';

function ContactFields() {
  return (
    <>
      <Form.Item
        name="fullName"
        label="Họ và tên"
        rules={[
          {
            required: true,
            min: VALIDATION.NAME_MIN_LENGTH,
            max: VALIDATION.NAME_MAX_LENGTH,
            whitespace: true,
            message: 'Nhập họ tên hợp lệ',
          },
        ]}
      >
        <Input
          prefix={<UserOutlined />}
          autoComplete="name"
          maxLength={VALIDATION.NAME_MAX_LENGTH}
        />
      </Form.Item>
      <Form.Item
        name="email"
        label="Email"
        rules={[{ required: true, type: 'email', message: 'Nhập email hợp lệ' }]}
      >
        <Input prefix={<MailOutlined />} autoComplete="email" />
      </Form.Item>
      <Form.Item
        name="phone"
        label="Số điện thoại (không bắt buộc)"
        rules={[{ pattern: VALIDATION.PHONE_PATTERN, message: 'Nhập số điện thoại hợp lệ' }]}
      >
        <Input prefix={<PhoneOutlined />} autoComplete="tel" inputMode="tel" />
      </Form.Item>
    </>
  );
}

function PasswordFields() {
  const lengthMessage = `Mật khẩu từ ${VALIDATION.PASSWORD_MIN_LENGTH} đến ${VALIDATION.PASSWORD_MAX_LENGTH} ký tự`;
  return (
    <>
      <Form.Item
        name="password"
        label="Mật khẩu"
        rules={[
          {
            required: true,
            min: VALIDATION.PASSWORD_MIN_LENGTH,
            max: VALIDATION.PASSWORD_MAX_LENGTH,
            message: lengthMessage,
          },
        ]}
      >
        <Input.Password prefix={<LockOutlined />} autoComplete="new-password" />
      </Form.Item>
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
    </>
  );
}

export function RegisterForm({ form, onSubmit, loading }) {
  return (
    <Form form={form} layout="vertical" onFinish={onSubmit} disabled={loading}>
      <ContactFields />
      <PasswordFields />
      <Button className="scms-auth-submit" type="primary" htmlType="submit" block loading={loading}>
        Tạo tài khoản
      </Button>
      <Typography.Paragraph className="scms-login-register">
        Đã có tài khoản? <Link to={ROUTES.LOGIN}>Đăng nhập</Link>
      </Typography.Paragraph>
    </Form>
  );
}
