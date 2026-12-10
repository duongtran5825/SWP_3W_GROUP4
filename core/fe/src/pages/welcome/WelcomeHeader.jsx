import { ThunderboltFilled } from '@ant-design/icons';
import { Link } from 'react-router';
import { ThemeSelector } from '@/components/common/ThemeSelector';
import { env } from '@/config/env';
import { ROUTES } from '@/constants';
import { WelcomeActions } from './WelcomeActions';
import { NAV_LINKS } from './welcomeContent';

/** Thanh điều hướng cố định: thương hiệu, neo tới các phần và nút đăng nhập nổi bật. */
export function WelcomeHeader() {
  return (
    <header className="scms-welcome-header">
      <div className="scms-welcome-header__inner">
        <Link
          className="scms-welcome-brand"
          to={ROUTES.WELCOME}
          aria-label={`${env.APP_NAME} — Trang chủ`}
        >
          <span className="scms-brand__mark" aria-hidden="true">
            <ThunderboltFilled />
          </span>
          <span className="scms-welcome-brand__name">{env.APP_NAME}</span>
        </Link>
        <nav className="scms-welcome-nav" aria-label="Điều hướng trang">
          {NAV_LINKS.map(({ id, label }) => (
            <a key={id} href={`#${id}`}>
              {label}
            </a>
          ))}
        </nav>
        <div className="scms-welcome-header__tools">
          <ThemeSelector />
          <WelcomeActions variant="header" />
        </div>
      </div>
    </header>
  );
}
