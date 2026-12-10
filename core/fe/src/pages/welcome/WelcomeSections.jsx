import { LANDING_IMAGES } from '@/constants/landing';
import { LandingImage } from './LandingImage';
import { BENEFITS, CLASS_HIGHLIGHTS, START_STEPS, WELCOME_ANCHORS } from './welcomeContent';

/** Tiêu đề dùng chung cho các phần nội dung. */
function SectionHeading({ id, eyebrow, title, description }) {
  return (
    <div className="scms-welcome-heading">
      <span className="scms-welcome-eyebrow">{eyebrow}</span>
      <h2 id={id}>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}

/** Lợi ích khi dùng tài khoản tại trung tâm. */
export function WelcomeBenefits() {
  return (
    <section
      id={WELCOME_ANCHORS.BENEFITS}
      className="scms-welcome-section"
      aria-labelledby="welcome-benefits-title"
    >
      <div className="scms-welcome-container">
        <SectionHeading
          id="welcome-benefits-title"
          eyebrow="VÌ SAO NÊN THAM GIA"
          title="Mọi thứ cho buổi tập của bạn, gọn trong một nơi"
          description="Không cần hỏi lại lịch hay tìm thông tin lớp ở nhiều chỗ khác nhau."
        />
        <ul className="scms-welcome-cards">
          {BENEFITS.map(({ icon: Icon, title, description }) => (
            <li key={title} className="scms-welcome-card">
              <span className="scms-welcome-card__icon" aria-hidden="true">
                <Icon />
              </span>
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Giới thiệu lớp học nhóm và cách đăng ký lớp. */
export function WelcomeClasses() {
  return (
    <section
      id={WELCOME_ANCHORS.CLASSES}
      className="scms-welcome-section scms-welcome-section--soft"
      aria-labelledby="welcome-classes-title"
    >
      <div className="scms-welcome-container scms-welcome-split">
        <LandingImage image={LANDING_IMAGES.GROUP_CLASS} className="scms-welcome-media--split" />
        <div>
          <SectionHeading
            id="welcome-classes-title"
            eyebrow="LỚP HỌC & HUẤN LUYỆN"
            title="Biết rõ lớp học và người hướng dẫn bạn"
            description="Thông tin huấn luyện viên phụ trách hiển thị ngay trên từng lớp, để bạn biết mình sẽ tập cùng ai trước khi đăng ký."
          />
          <ul className="scms-welcome-checks">
            {CLASS_HIGHLIGHTS.map(({ icon: Icon, text }) => (
              <li key={text}>
                <span aria-hidden="true">
                  <Icon />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** Bốn bước để bắt đầu, khớp với luồng đăng ký – xác minh – chọn lớp hiện có. */
export function WelcomeSteps() {
  return (
    <section
      id={WELCOME_ANCHORS.STEPS}
      className="scms-welcome-section"
      aria-labelledby="welcome-steps-title"
    >
      <div className="scms-welcome-container">
        <SectionHeading
          id="welcome-steps-title"
          eyebrow="CÁCH BẮT ĐẦU"
          title="Bắt đầu chỉ với bốn bước"
        />
        <ol className="scms-welcome-steps">
          {START_STEPS.map(({ icon: Icon, title, description }, index) => (
            <li key={title} className="scms-welcome-step">
              <span className="scms-welcome-step__number" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="scms-welcome-card__icon" aria-hidden="true">
                <Icon />
              </span>
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
