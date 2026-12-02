import { useMutation } from '@tanstack/react-query';
import { Alert, App, Button, Form } from 'antd';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ROUTES } from '@/constants';
import * as authService from '@/services/auth.service';
import { RegisterForm } from './RegisterForm';

/** Tạo tài khoản hội viên bằng API đăng ký hiện có. */
export function RegisterPage() {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { message } = App.useApp();
  const [created, setCreated] = useState(false);
  const mutation = useMutation({
    mutationFn: ({ fullName, email, password, phone }) =>
      authService.register({ fullName, email, password, phone: phone?.trim() || undefined }),
    onSuccess: ({ message: result }) => {
      setCreated(true);
      void message.success(result || 'Đăng ký thành công');
    },
    onError: (error) => {
      form.setFields(error.toFormFields());
      void message.error(error.message);
    },
  });

  if (created) {
    return (
      <>
        <Alert
          type="success"
          showIcon
          title="Tài khoản đã được tạo"
          description="Quay lại màn hình đăng nhập để tiếp tục."
        />
        <Button
          className="scms-auth-submit"
          type="primary"
          block
          onClick={() => navigate(ROUTES.LOGIN)}
        >
          Đến đăng nhập
        </Button>
      </>
    );
  }

  return <RegisterForm form={form} onSubmit={mutation.mutate} loading={mutation.isPending} />;
}
