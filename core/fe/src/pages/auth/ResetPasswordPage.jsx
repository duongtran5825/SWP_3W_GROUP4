import { useMutation, useQuery } from '@tanstack/react-query';
import { Alert, App, Button, Form, Space } from 'antd';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { ROUTES } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import * as authService from '@/services/auth.service';
import { getApiOperationErrorMessage } from '@/utils/apiAvailability';
import { isRetryableResetError, isValidResetTokenFormat } from '@/utils/passwordReset';
import { ResetPasswordForm } from './ResetPasswordForm';

function ResetCompletedNotice({ resultMessage, onGoLogin }) {
  return (
    <Space orientation="vertical" size="middle" style={{ width: '100%' }}>
      <Alert
        type="success"
        showIcon
        title={resultMessage || 'Mật khẩu đã được cập nhật'}
        description="Các phiên đăng nhập cũ đã hết hiệu lực. Bạn có thể đăng nhập bằng mật khẩu mới ngay bây giờ."
      />
      <Button className="scms-auth-submit" type="primary" block onClick={onGoLogin}>
        Đến đăng nhập
      </Button>
    </Space>
  );
}

function InvalidResetLinkNotice({ description, retryable, onRetry }) {
  return (
    <Space orientation="vertical" size="middle" style={{ width: '100%' }}>
      <Alert
        type={retryable ? 'error' : 'warning'}
        showIcon
        title={retryable ? 'Chưa thể kiểm tra liên kết' : 'Liên kết không còn dùng được'}
        description={description}
        action={retryable && <Button onClick={onRetry}>Thử lại</Button>}
      />
      <Link to={ROUTES.FORGOT_PASSWORD}>
        <Button className="scms-auth-submit" type="primary" block>
          Yêu cầu liên kết mới
        </Button>
      </Link>
      <div className="scms-auth-return">
        <Link to={ROUTES.LOGIN}>Quay lại đăng nhập</Link>
      </div>
    </Space>
  );
}

function resolveLinkProblem(hasValidFormat, check) {
  if (!hasValidFormat || check.data?.data?.valid === false) {
    return {
      retryable: false,
      description: 'Liên kết đặt lại không hợp lệ, đã sử dụng hoặc đã hết hạn.',
    };
  }
  if (!check.isError) return null;
  const retryable = isRetryableResetError(check.error);
  const description = retryable
    ? getApiOperationErrorMessage(check.error, 'kiểm tra liên kết đặt lại mật khẩu')
    : check.error?.message || 'Liên kết đặt lại không hợp lệ, đã sử dụng hoặc đã hết hạn.';
  return { retryable, description };
}

/** Kiểm tra token và cập nhật mật khẩu mới từ liên kết email (Màn S19 - S2-44). */
export function ResetPasswordPage() {
  const [form] = Form.useForm();
  const [searchParams] = useSearchParams();
  const [completedMessage, setCompletedMessage] = useState(null);
  const token = searchParams.get('token')?.trim() ?? '';
  const hasValidFormat = isValidResetTokenFormat(token);
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { message } = App.useApp();

  const check = useQuery({
    queryKey: ['auth', 'password-reset', token],
    queryFn: () => authService.validatePasswordReset(token),
    enabled: hasValidFormat && !completedMessage,
    retry: false,
  });

  const mutation = useMutation({
    mutationFn: ({ password }) => authService.confirmPasswordReset({ token, password }),
    onSuccess: ({ message: result }) => {
      logout();
      const text = result || 'Mật khẩu đã được cập nhật';
      setCompletedMessage(text);
      void message.success(text);
    },
    onError: (error) => {
      form.setFields(error.toFormFields());
      void message.error(getApiOperationErrorMessage(error, 'đặt lại mật khẩu'));
    },
  });

  if (completedMessage) {
    return (
      <ResetCompletedNotice
        resultMessage={completedMessage}
        onGoLogin={() => navigate(ROUTES.LOGIN, { replace: true })}
      />
    );
  }

  const linkProblem = resolveLinkProblem(hasValidFormat, check);
  if (linkProblem) {
    return (
      <InvalidResetLinkNotice
        description={linkProblem.description}
        retryable={linkProblem.retryable}
        onRetry={() => check.refetch()}
      />
    );
  }

  if (check.isPending) {
    return <Alert type="info" showIcon title="Đang kiểm tra liên kết đặt lại mật khẩu…" />;
  }

  return (
    <ResetPasswordForm
      form={form}
      onSubmit={mutation.mutate}
      loading={mutation.isPending}
      error={mutation.error}
    />
  );
}
