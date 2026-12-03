import { ThunderboltFilled } from '@ant-design/icons';
import { Typography } from 'antd';
import { Outlet, useLocation } from 'react-router';
import { env } from '@/config/env';
import { ThemeSelector } from '@/components/common/ThemeSelector';
import { ROUTES } from '@/constants';
import '@/styles/authExperience.css';

function AuthBrandPanel() {
  return (
    <aside className="scms-auth-brand">
      <div className="scms-auth-brand__top">
        <span className="scms-brand__mark">
          <ThunderboltFilled />
        </span>
        <span className="scms-auth-brand__name">{env.APP_NAME}</span>
        <span className="scms-auth-brand__caption">QUẢN LÝ TRUNG TÂM THỂ THAO</span>
      </div>
      <div className="scms-auth-brand__content">
        <div className="scms-auth-quote">
          <Typography.Title level={2}>Quản lý trung tâm thể thao</Typography.Title>
          <Typography.Text>
            Theo dõi lớp học, bộ môn, phòng tập và hóa đơn theo quyền tài khoản.
          </Typography.Text>
        </div>
      </div>
      <span className="scms-auth-brand__copyright">
        © {new Date().getFullYear()} {env.APP_NAME}
      </span>
    </aside>
  );
}

const AUTH_HEADINGS = {
  [ROUTES.LOGIN]: {
    title: 'Đăng nhập',
    subtitle: 'Truy cập các chức năng theo quyền tài khoản của bạn.',
  },
  [ROUTES.REGISTER]: {
    title: 'Tạo tài khoản',
    subtitle: 'Đăng ký tài khoản hội viên.',
  },
  [ROUTES.FORGOT_PASSWORD]: {
    title: 'Quên mật khẩu',
    subtitle: 'Nhập email để yêu cầu hướng dẫn đặt lại mật khẩu.',
  },
  [ROUTES.RESET_PASSWORD]: {
    title: 'Đặt mật khẩu mới',
    subtitle: 'Chọn mật khẩu mới cho tài khoản của bạn.',
  },
  [ROUTES.VERIFY_EMAIL]: {
    title: 'Xác minh email',
    subtitle: 'Hoàn tất xác minh để bảo vệ tài khoản của bạn.',
  },
};

/** Layout xác thực hai cột theo hệ thống hình ảnh Sports Center. */
export function AuthLayout() {
  const { pathname } = useLocation();
  const { title, subtitle } = AUTH_HEADINGS[pathname] ?? AUTH_HEADINGS[ROUTES.LOGIN];
  const isRegister = pathname === ROUTES.REGISTER;

  return (
    <div
      className={`scms-auth-shell scms-auth-experience${isRegister ? ' scms-auth-experience--register' : ''}`}
    >
      <AuthBrandPanel />
      <main className="scms-auth-form-panel">
        <div className="scms-auth-theme">
          <ThemeSelector />
        </div>
        <section className="scms-auth-form-wrap">
          <div className="scms-auth-mobile-brand">
            <span className="scms-brand__mark">
              <ThunderboltFilled />
            </span>
            <Typography.Text strong>{env.APP_NAME}</Typography.Text>
          </div>
          <span className="scms-auth-form-eyebrow">
            {isRegister
              ? `THAM GIA ${env.APP_NAME.toUpperCase()}`
              : `TÀI KHOẢN ${env.APP_NAME.toUpperCase()}`}
          </span>
          <Typography.Title className="scms-auth-title" level={1}>
            {title}
          </Typography.Title>
          <Typography.Paragraph className="scms-auth-subtitle">{subtitle}</Typography.Paragraph>
          <Outlet />
        </section>
      </main>
    </div>
  );
}
