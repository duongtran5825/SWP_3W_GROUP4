import { MailOutlined } from '@ant-design/icons';
import { useMutation } from '@tanstack/react-query';
import { Alert, App, Button, Form, Input } from 'antd';
import { useState } from 'react';
import { Link } from 'react-router';
import { ROUTES } from '@/constants';
import * as authService from '@/services/auth.service';

/** Gửi yêu cầu đặt lại mà không xác nhận email có tài khoản hay không. */
export function ForgotPasswordPage() {
  const [requested, setRequested] = useState(false);
  const { message } = App.useApp();
  const mutation = useMutation({
    mutationFn: authService.requestPasswordReset,
    onSuccess: ({ message: result }) => {
      setRequested(true);
      void message.success(result || 'Đã tiếp nhận yêu cầu');
    },
    onError: (error) => void message.error(error.message),
  });

  if (requested) {
    return (
      <>
        <Alert
          type="success"
          showIcon
          title="Đã tiếp nhận yêu cầu"
          description="Nếu email có tài khoản, hướng dẫn đặt lại mật khẩu sẽ được gửi tới hộp thư đó. Hãy kiểm tra cả thư mục spam."
        />
        <Button className="scms-auth-submit" block onClick={() => setRequested(false)}>
          Gửi yêu cầu khác
        </Button>
      </>
    );
  }

  return (
    <Form layout="vertical" onFinish={mutation.mutate} disabled={mutation.isPending}>
      <Form.Item
        name="email"
        label="Email tài khoản"
        rules={[{ required: true, type: 'email', message: 'Nhập email hợp lệ' }]}
      >
        <Input prefix={<MailOutlined />} autoComplete="email" />
      </Form.Item>
      <Button
        className="scms-auth-submit"
        type="primary"
        htmlType="submit"
        block
        loading={mutation.isPending}
      >
        Gửi hướng dẫn
      </Button>
      <div className="scms-auth-return">
        <Link to={ROUTES.LOGIN}>Quay lại đăng nhập</Link>
      </div>
    </Form>
  );
}
