import { LockOutlined } from '@ant-design/icons';
import { Alert, Button, Form, Input, Space } from 'antd';
import { Link } from 'react-router';
import { ROUTES, VALIDATION } from '@/constants';
import { getApiOperationErrorMessage } from '@/utils/apiAvailability';

function PasswordConfirmation() {
  return (
    <Form.Item
      name="confirmPassword"
      label="Xác nhận mật khẩu mới"
      dependencies={['password']}
      rules={[
        { required: true, message: 'Nhập lại mật khẩu mới' },
        ({ getFieldValue }) => ({
          validator(_, value) {
            return !value || getFieldValue('password') === value
              ? Promise.resolve()
              : Promise.reject(new Error('Mật khẩu xác nhận chưa khớp'));
          },
        }),
      ]}
    >
      <Input.Password
        prefix={<LockOutlined />}
        placeholder="Nhập lại mật khẩu mới"
        autoComplete="new-password"
      />
    </Form.Item>
  );
}

/** Biểu mẫu nhập mật khẩu mới cho luồng đặt lại mật khẩu (Màn S19 - S2-44). */
export function ResetPasswordForm({ form, onSubmit, loading, error }) {
  const lengthMessage = `Mật khẩu từ ${VALIDATION.PASSWORD_MIN_LENGTH} đến ${VALIDATION.PASSWORD_MAX_LENGTH} ký tự`;
  const hasFieldErrors = Boolean(error?.toFormFields?.().length);

  return (
    <Form form={form} layout="vertical" onFinish={onSubmit} disabled={loading}>
      {error && (
        <Alert
          showIcon
          type="error"
          style={{ marginBottom: 16 }}
          title={getApiOperationErrorMessage(error, 'đặt lại mật khẩu')}
          description={
            !hasFieldErrors && (
              <Space size="small" wrap>
                <span>Nếu liên kết đã hết hạn, bạn có thể</span>
                <Link to={ROUTES.FORGOT_PASSWORD}>yêu cầu liên kết mới</Link>
              </Space>
            )
          }
        />
      )}
      <Form.Item
        name="password"
        label="Mật khẩu mới"
        extra={lengthMessage}
        rules={[
          {
            required: true,
            min: VALIDATION.PASSWORD_MIN_LENGTH,
            max: VALIDATION.PASSWORD_MAX_LENGTH,
            message: lengthMessage,
          },
        ]}
      >
        <Input.Password
          prefix={<LockOutlined />}
          placeholder="Nhập mật khẩu mới"
          autoComplete="new-password"
        />
      </Form.Item>
      <PasswordConfirmation />
      <Button className="scms-auth-submit" type="primary" htmlType="submit" block loading={loading}>
        Lưu mật khẩu mới
      </Button>
      <div className="scms-auth-return">
        <Link to={ROUTES.LOGIN}>Quay lại đăng nhập</Link>
      </div>
    </Form>
  );
}
