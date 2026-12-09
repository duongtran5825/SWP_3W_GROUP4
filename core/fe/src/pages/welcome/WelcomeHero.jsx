import { CheckCircleFilled } from '@ant-design/icons';
import { env } from '@/config/env';
import { LANDING_IMAGES } from '@/constants/landing';
import { LandingImage } from './LandingImage';
import { WelcomeActions } from './WelcomeActions';
import { HERO_POINTS } from './welcomeContent';

/** Phần mở đầu: thông điệp chính, lời kêu gọi hành động và ảnh huấn luyện viên. */
export function WelcomeHero() {
  return (
    <section className="scms-welcome-hero" aria-labelledby="welcome-hero-title">
      <div className="scms-welcome-container scms-welcome-hero__grid">
        <div className="scms-welcome-hero__copy">
          <span className="scms-welcome-eyebrow">
            {env.APP_NAME.toUpperCase()} · TRUNG TÂM THỂ THAO
          </span>
          <h1 id="welcome-hero-title">
            Tập đúng lớp, đúng lịch, <span>có huấn luyện viên đồng hành.</span>
          </h1>
          <p className="scms-welcome-lead">
            Tìm lớp học phù hợp, theo dõi lịch tập của bạn và biết rõ ai là huấn luyện viên phụ
            trách — tất cả trong một tài khoản.
          </p>
          <WelcomeActions variant="hero" />
          <ul className="scms-welcome-points">
            {HERO_POINTS.map((point) => (
              <li key={point}>
                <CheckCircleFilled aria-hidden /> {point}
              </li>
            ))}
          </ul>
        </div>
        <div className="scms-welcome-hero__visual">
          <LandingImage image={LANDING_IMAGES.HERO} className="scms-welcome-media--hero" priority />
        </div>
      </div>
    </section>
  );
}
