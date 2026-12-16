import { ArrowRightOutlined, CalendarOutlined } from '@ant-design/icons';
import { Space, Typography } from 'antd';
import { Link } from 'react-router';
import { DATE_FORMATS, ROUTES } from '@/constants';

/** Lời chào gọn và hành động chính lấy từ khu vực được phép sử dụng. */
export function DashboardHero({ user, primary, today, teaching }) {
  return (
    <section className="scms-dashboard-hero">
      <div className="scms-dashboard-hero__copy">
        <div className="scms-dashboard-date scms-dashboard-hero__date">
          <CalendarOutlined aria-hidden="true" />
          Hôm nay, {today.format(DATE_FORMATS.DATE)} · Giờ Việt Nam
        </div>
        <Typography.Title level={1}>
          <span className="scms-dashboard-hero__greeting">Chào mừng trở lại, </span>
          <span className="scms-dashboard-hero__name">{user?.fullName || 'bạn'}</span>
        </Typography.Title>
        {teaching && (
          <Typography.Paragraph className="scms-dashboard-hero__description">
            Theo dõi lịch dạy, lớp đang phụ trách và tiến độ học viên của bạn.
          </Typography.Paragraph>
        )}
        <Space wrap>
          <Link
            className="scms-dashboard-action scms-dashboard-action--primary"
            to={primary?.path || ROUTES.PROFILE}
          >
            {primary?.title || 'Xem hồ sơ'} <ArrowRightOutlined aria-hidden="true" />
          </Link>
          {primary?.path !== ROUTES.PROFILE && (
            <Link className="scms-dashboard-action" to={ROUTES.PROFILE}>
              Xem hồ sơ
            </Link>
          )}
        </Space>
      </div>
    </section>
  );
}
