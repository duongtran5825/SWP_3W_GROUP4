import { useMutation } from '@tanstack/react-query';
import { Alert, Button, Space } from 'antd';
import { Link, useSearchParams } from 'react-router';
import { ROUTES } from '@/constants';
import { confirmEmailVerification } from '@/services/auth.service';

/** Mở liên kết để xem trang, chỉ dùng token khi người dùng bấm xác nhận. */
export function VerifyEmailPage() {
  const [params] = useSearchParams();
  const token = params.get('token')?.trim();
  const confirmation = useMutation({ mutationFn: confirmEmailVerification });
  const validLink = token && /^[a-f\d]{64}$/i.test(token);

  return (
    <Space orientation="vertical" className="scms-full-width">
      {confirmation.isSuccess ? (
        <Alert
          showIcon
          type="success"
          title={
            confirmation.data?.data?.emailChanged ? 'Đã xác nhận email mới' : 'Đã xác minh email'
          }
        />
      ) : (
        <>
          {!validLink && <Alert showIcon type="warning" title="Liên kết xác minh không hợp lệ" />}
          {confirmation.isError && (
            <Alert showIcon type="error" title={confirmation.error.message} />
          )}
          {validLink && (
            <Button
              type="primary"
              loading={confirmation.isPending}
              onClick={() => confirmation.mutate({ token })}
            >
              Xác nhận email
            </Button>
          )}
        </>
      )}
      <Link to={ROUTES.LOGIN}>Về trang đăng nhập</Link>
    </Space>
  );
}
