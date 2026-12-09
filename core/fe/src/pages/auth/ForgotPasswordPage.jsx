import { MailOutlined } from '@ant-design/icons';
import { useMutation } from '@tanstack/react-query';
import { Alert, App, Button, Form, Input, Space, Typography } from 'antd';
import { useState } from 'react';
import { Link } from 'react-router';
import { ROUTES } from '@/constants';
import * as authService from '@/services/auth.service';
import { getApiOperationErrorMessage } from '@/utils/apiAvailability';
import { normalizeResetEmail } from '@/utils/passwordReset';

function ForgotPasswordSuccess({ email, resultMessage, onReset }) {
  return (
    <Space orientation="vertical" size="middle" style={{ width: '100%' }}>
      <Alert
        type="success"
        showIcon
        title="Đã tiếp nhận yêu cầu"
        description={
          <Space orientation="vertical" size="small">
            <span>
              {resultMessage ||
                'Nếu email có tài khoản, hướng dẫn đặt lại mật khẩu sẽ được gửi tới hộp thư đó.'}
            </span>
            <Typography.Text type="secondary">
              Email đã gửi: <strong>{email}</strong>. Vui lòng kiểm tra cả hộp thư đến và thư mục
              spam.
            </Typography.Text>
          </Space>
        }
      />
      <Button className="scms-auth-submit" block onClick={onReset}>
        Gửi yêu cầu cho email khác
      </Button>
      <div className="scms-auth-return">
        <Link to={ROUTES.LOGIN}>Quay lại đăng nhập</Link>
      </div>
    </Space>
  );
}

/** Gửi link đặt lại mật khẩu mà không tiết lộ email có tồn tại (Màn S19 - S2-43). */
export function ForgotPasswordPage() {
  const [form] = Form.useForm();
  const [submitted, setSubmitted] = useState(null);
  const { message } = App.useApp();
  const mutation = useMutation({
    mutationFn: ({ email }) =>
      authService.requestPasswordReset({ email: normalizeResetEmail(email) }),
    onSuccess: ({ message: result }, variables) => {
      const email = normalizeResetEmail(variables.email);
      setSubmitted({ email, message: result });
      void message.success(result || 'Đã tiếp nhận yêu cầu');
    },
    onError: (error) => {
      form.setFields(error.toFormFields());
      void message.error(getApiOperationErrorMessage(error, 'gửi yêu cầu đặt lại mật khẩu'));
    },
  });

  const handleReset = () => {
    setSubmitted(null);
    mutation.reset();
    form.resetFields();
  };

  if (submitted) {
    return (
      <ForgotPasswordSuccess
        email={submitted.email}
        resultMessage={submitted.message}
        onReset={handleReset}
      />
    );
  }

  return (
    <Form form={form} layout="vertical" onFinish={mutation.mutate} disabled={mutation.isPending}>
      {mutation.isError && (
        <Alert
          showIcon
          type="error"
          style={{ marginBottom: 16 }}
          title={getApiOperationErrorMessage(mutation.error, 'gửi yêu cầu đặt lại mật khẩu')}
        />
      )}
      <Form.Item
        name="email"
        label="Email tài khoản"
        normalize={(value) => value?.trim()}
        extra="Hệ thống sẽ gửi liên kết đặt lại mật khẩu dùng một lần nếu email khớp với tài khoản."
        rules={[{ required: true, type: 'email', message: 'Nhập email hợp lệ' }]}
      >
        <Input prefix={<MailOutlined />} placeholder="Nhập email đã đăng ký" autoComplete="email" />
      </Form.Item>
      <Button
        className="scms-auth-submit"
        type="primary"
        htmlType="submit"
        block
        loading={mutation.isPending}
      >
        Gửi liên kết đặt lại mật khẩu
      </Button>
      <div className="scms-auth-return">
        <Link to={ROUTES.LOGIN}>Quay lại đăng nhập</Link>
      </div>
    </Form>
  );
}
