import { ArrowRightOutlined, CheckCircleOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { Link } from 'react-router';
import { PERMISSIONS as P } from '@scms/shared';
import { ROUTES } from '@/constants';
import { usePermission } from '@/hooks/usePermission';
import { useResource } from './operations';

/** Lối tắt theo số việc cần xử lý của tài khoản. */
export function DashboardTasks() {
  const { can } = usePermission();
  const query = useResource(can(P.DASHBOARD_VIEW) && '/training/overview');
  const data = query.data?.data;
  if (!data || !Object.keys(data).length) return null;
  const links = [
    ['pending', 'Bài tập và kế hoạch chưa hoàn thành', ROUTES.TRAINING],
    ['awaiting', 'Bài đã giao còn người chưa hoàn thành', ROUTES.TRAINING],
    [
      'support',
      can(P.SUPPORT_RESOLVE) ? 'Yêu cầu chuyển quản lý' : 'Yêu cầu hỗ trợ đang chờ',
      ROUTES.SUPPORT,
    ],
  ];
  return (
    <section className="scms-dashboard-tasks">
      <div className="scms-dashboard-tasks__heading">
        <span aria-hidden="true">
          <CheckCircleOutlined />
        </span>
        <strong>Việc cần theo dõi</strong>
      </div>
      {links
        .filter(([key]) => key in data)
        .map(([key, title, path]) => (
          <Link key={key} to={path} data-pending={Boolean(data[key])}>
            {data[key] ? <ClockCircleOutlined /> : <CheckCircleOutlined />}
            <span>{title}</span>
            <b>{data[key]}</b>
            <ArrowRightOutlined />
          </Link>
        ))}
    </section>
  );
}
