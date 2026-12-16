import { DashboardTasks } from '../operations/DashboardTasks';
import { ArrowRightOutlined } from '@ant-design/icons';
import { Card, Typography } from 'antd';
import { Link } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import { usePermission } from '@/hooks/usePermission';
import { routeRegistry } from '@/router/routeRegistry';
import { DashboardHero } from './DashboardHero';
import { DashboardOverview } from './DashboardOverview';
import { DashboardWidgets } from './DashboardWidgets';
import { buildDashboardShortcuts } from './dashboardData';
import { useDashboardOverview } from './useDashboardOverview';
import '@/styles/dashboardExperience.css';
import '@/styles/dashboardCoach.css';
import '@/styles/dashboardCoachPanels.css';
import '@/styles/dashboardTasks.css';

/** Tổng quan công việc và lịch thực tế theo quyền của tài khoản đang đăng nhập (S3-47). */
export default function DashboardPage() {
  const { user } = useAuth();
  const { can } = usePermission();
  const shortcuts = buildDashboardShortcuts(routeRegistry, can);
  const overview = useDashboardOverview(can);
  const teaching = overview.kind === 'teaching';

  return (
    <div className="scms-dashboard-experience" data-audience={teaching ? 'teaching' : 'general'}>
      <DashboardHero
        user={user}
        primary={shortcuts[0]}
        today={overview.today}
        teaching={teaching}
      />
      <div
        className={`scms-dashboard-panels${teaching ? ' scms-dashboard-panels--teaching' : ''}`}
      >
        <DashboardWidgets overview={overview} userId={user?.id} />
        <DashboardOverview overview={overview} />
      </div>
      <DashboardTasks />
      <div className="scms-section-heading">
        <span>
          <Typography.Title level={2}>Truy cập nhanh</Typography.Title>
        </span>
      </div>
      <div className="scms-dashboard-shortcuts">
        {shortcuts.map((item) => (
          <Card key={item.path} className="scms-shortcut-card">
            <Link className="scms-shortcut-card__link" to={item.path}>
              <span className="scms-shortcut-card__icon">{item.icon}</span>
              <span className="scms-shortcut-card__copy">
                <Typography.Text className="scms-shortcut-card__title">
                  {item.title}
                </Typography.Text>
                <Typography.Text className="scms-shortcut-card__description">
                  {item.description}
                </Typography.Text>
              </span>
              <ArrowRightOutlined className="scms-shortcut-card__arrow" />
            </Link>
          </Card>
        ))}
      </div>
    </div>
  );
}
