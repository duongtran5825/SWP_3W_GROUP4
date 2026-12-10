import { ThunderboltFilled } from '@ant-design/icons';
import { env } from '@/config/env';
import { LANDING_IMAGES, UNSPLASH_URL } from '@/constants/landing';
import { WelcomeActions } from './WelcomeActions';

/** Lời kêu gọi đăng ký cuối trang. */
export function WelcomeCta() {
  return (
    <section className="scms-welcome-cta" aria-labelledby="welcome-cta-title">
      <div className="scms-welcome-container scms-welcome-cta__inner">
        <div>
          <h2 id="welcome-cta-title">Sẵn sàng cho buổi tập đầu tiên?</h2>
          <p>Tạo tài khoản để xem các lớp đang mở và đăng ký lớp phù hợp với bạn.</p>
        </div>
        <WelcomeActions variant="cta" />
      </div>
    </section>
  );
}

/** Chân trang kèm ghi nguồn ảnh theo khuyến nghị của Unsplash. */
export function WelcomeFooter() {
  const photos = [LANDING_IMAGES.HERO, LANDING_IMAGES.GROUP_CLASS];
  return (
    <footer className="scms-welcome-footer">
      <div className="scms-welcome-container scms-welcome-footer__inner">
        <span className="scms-welcome-footer__brand">
          <ThunderboltFilled aria-hidden /> © {new Date().getFullYear()} {env.APP_NAME}
        </span>
        <p className="scms-welcome-footer__credit">
          Ảnh:{' '}
          {photos.map((photo, index) => (
            <span key={photo.author}>
              {index > 0 && ', '}
              <a href={photo.authorUrl} target="_blank" rel="noopener noreferrer">
                {photo.author}
              </a>
            </span>
          ))}{' '}
          trên{' '}
          <a href={UNSPLASH_URL} target="_blank" rel="noopener noreferrer">
            Unsplash
          </a>
        </p>
      </div>
    </footer>
  );
}
