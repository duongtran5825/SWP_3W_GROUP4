import { ArrowRightOutlined, LoginOutlined } from '@ant-design/icons';
import { Link } from 'react-router';
import { ROUTES } from '@/constants';
import { useAuth } from '@/hooks/useAuth';

const VARIANT_LABELS = {
  header: { register: 'Đăng ký', login: 'Đăng nhập' },
  hero: { register: 'Đăng ký tài khoản', login: 'Đăng nhập' },
  cta: { register: 'Tạo tài khoản', login: 'Tôi đã có tài khoản' },
};

/**
 * Cụm nút điều hướng tới trang xác thực có sẵn. Đã đăng nhập thì chỉ đưa về trang chính:
 * ProtectedRoute + PermissionRoute hiện có tự quyết định màn hình được phép xem.
 * @param {{ variant: 'header' | 'hero' | 'cta' }} props
 */
export function WelcomeActions({ variant }) {
  const { isAuthenticated } = useAuth();
  const labels = VARIANT_LABELS[variant];
  const loginFirst = variant === 'header';

  if (isAuthenticated) {
    return (
      <div className={`scms-welcome-actions scms-welcome-actions--${variant}`}>
        <Link className="scms-welcome-btn scms-welcome-btn--primary" to={ROUTES.DASHBOARD}>
          Vào hệ thống <ArrowRightOutlined aria-hidden />
        </Link>
      </div>
    );
  }

  // Ở thanh điều hướng, "Đăng nhập" là nút nổi bật; ở các khối nội dung, ưu tiên "Đăng ký".
  const registerClass = loginFirst
    ? 'scms-welcome-btn--ghost scms-welcome-btn--register'
    : 'scms-welcome-btn--primary';
  const loginClass = loginFirst ? 'scms-welcome-btn--primary' : 'scms-welcome-btn--outline';

  return (
    <div className={`scms-welcome-actions scms-welcome-actions--${variant}`}>
      <Link to={ROUTES.REGISTER} className={`scms-welcome-btn ${registerClass}`}>
        {labels.register}
        {!loginFirst && <ArrowRightOutlined aria-hidden />}
      </Link>
      <Link to={ROUTES.LOGIN} className={`scms-welcome-btn ${loginClass}`}>
        {loginFirst && <LoginOutlined aria-hidden />}
        {labels.login}
      </Link>
    </div>
  );
}
