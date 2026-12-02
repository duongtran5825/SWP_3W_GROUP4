import { useMutation, useQuery } from '@tanstack/react-query';
import { Alert, App, Form } from 'antd';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { ROUTES } from '@/constants';
import * as authService from '@/services/auth.service';
import { ResetPasswordForm } from './ResetPasswordForm';

/** Kiểm tra token trước khi nhận mật khẩu mới. */
export function ResetPasswordPage() {
  const [form] = Form.useForm();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token')?.trim();
  const navigate = useNavigate();
  const { message } = App.useApp();
  const check = useQuery({
    queryKey: ['auth', 'password-reset', token],
    queryFn: () => authService.validatePasswordReset(token),
    enabled: Boolean(token),
    retry: false,
  });
  const mutation = useMutation({
    mutationFn: ({ password }) => authService.confirmPasswordReset({ token, password }),
    onSuccess: ({ message: result }) => {
      void message.success(result || 'Mật khẩu đã được cập nhật');
      navigate(ROUTES.LOGIN, { replace: true });
    },
    onError: (error) => {
      form.setFields(error.toFormFields());
      void message.error(error.message);
    },
  });

  if (!token || check.isError || check.data?.data?.valid === false) {
    return (
      <Alert
        type="warning"
        showIcon
        title="Liên kết không còn dùng được"
        description={
          <>
            <span>Hãy yêu cầu một liên kết đặt lại mới. </span>
            <Link to={ROUTES.FORGOT_PASSWORD}>Quên mật khẩu</Link>
          </>
        }
      />
    );
  }
  if (check.isPending) return <Alert type="info" showIcon title="Đang kiểm tra liên kết…" />;

  return <ResetPasswordForm form={form} onSubmit={mutation.mutate} loading={mutation.isPending} />;
}
