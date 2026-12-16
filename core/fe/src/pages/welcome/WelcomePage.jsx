import { useEffect } from 'react';
import { env } from '@/config/env';
import { WelcomeCta, WelcomeFooter } from './WelcomeFooter';
import { WelcomeHeader } from './WelcomeHeader';
import { WelcomeHero } from './WelcomeHero';
import { WelcomeBenefits, WelcomeClasses, WelcomeSteps } from './WelcomeSections';
import './welcome.css';
import './welcomeHero.css';
import './welcomeSections.css';
import './welcomeFooter.css';
import './welcomeResponsive.css';

const MAIN_CONTENT_ID = 'welcome-main';

/**
 * Trang giới thiệu công khai. Không gọi API và không có số liệu vận hành:
 * nội dung chỉ mô tả các chức năng đã có, các nút dẫn tới trang đăng nhập/đăng ký hiện có.
 */
export function WelcomePage() {
  useEffect(() => {
    document.title = `${env.APP_NAME} · Chào mừng`;
    return () => {
      document.title = `${env.APP_NAME} · Quản lý trung tâm thể thao`;
    };
  }, []);

  return (
    <div className="scms-welcome">
      <a className="scms-welcome-skip" href={`#${MAIN_CONTENT_ID}`}>
        Bỏ qua đến nội dung chính
      </a>
      <WelcomeHeader />
      <main id={MAIN_CONTENT_ID} tabIndex={-1}>
        <WelcomeHero />
        <WelcomeBenefits />
        <WelcomeClasses />
        <WelcomeSteps />
        <WelcomeCta />
      </main>
      <WelcomeFooter />
    </div>
  );
}
