import { RightOutlined } from '@ant-design/icons';
import { Empty, Typography } from 'antd';
import { Link } from 'react-router';
import { env } from '@/config/env';
import { ROUTES } from '@/constants';
import { usePermission } from '@/hooks/usePermission';
import { canAccessRoute } from '@/router/canAccessRoute';
import { routeRegistry } from '@/router/routeRegistry';

const descriptions = {
  [ROUTES.OPEN_CLASSES]: 'Xem lịch học, học phí và đăng ký vào lớp còn chỗ.',
  [ROUTES.MANAGE_CLASSES]: 'Tạo lớp, đổi lịch và xem danh sách học viên.',
  [ROUTES.MANAGE_RESOURCES]: 'Cập nhật bộ môn, phòng tập và sức chứa.',
  [ROUTES.MEMBERS]: 'Tra cứu thông tin hội viên.',
  [ROUTES.SYSTEM_SETTINGS]: 'Xem các cấu hình của trung tâm.',
  [ROUTES.PAYMENTS]: 'Tra cứu hóa đơn, hạn thanh toán và biên lai.',
};

/** Lối tắt đến các màn hình được cấp quyền cho tài khoản hiện tại. */
export default function StarterHomePage() {
  const { can } = usePermission();
  const shortcuts = routeRegistry.filter(
    (route) =>
      route.menu &&
      ![ROUTES.DASHBOARD, ROUTES.PROFILE, ROUTES.CHANGE_PASSWORD, ROUTES.NOTIFICATIONS].includes(
        route.path,
      ) &&
      canAccessRoute(route, can),
  );
  return (
    <section className="scms-sprint-home" aria-labelledby="sprint-home-title">
      <header className="scms-sprint-home__header">
        <Typography.Title level={2} id="sprint-home-title">
          {env.APP_NAME}
        </Typography.Title>
        <Typography.Paragraph>Chọn công việc cần làm</Typography.Paragraph>
      </header>
      {shortcuts.length ? (
        <nav className="scms-sprint-home__routes" aria-label="Lối tắt">
          {shortcuts.map(({ path, menu }) => (
            <Link to={path} key={path} className="scms-sprint-home__link">
              <span className="scms-sprint-home__icon" aria-hidden>
                {menu.icon}
              </span>
              <span>
                <strong>{menu.label}</strong>
                {descriptions[path] && <span>{descriptions[path]}</span>}
              </span>
              <RightOutlined aria-hidden />
            </Link>
          ))}
        </nav>
      ) : (
        <Empty description="Tài khoản chưa được cấp quyền cho các chức năng Sprint 1" />
      )}
    </section>
  );
}
