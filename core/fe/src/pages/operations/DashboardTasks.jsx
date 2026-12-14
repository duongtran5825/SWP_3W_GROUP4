import { Card, Flex, Tag } from 'antd';
import { Link } from 'react-router';
import { PERMISSIONS as P } from '@scms/shared';
import { ROUTES } from '@/constants';
import { usePermission } from '@/hooks/usePermission';
import { useResource } from './operations';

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
    <Card size="small" title="Việc cần theo dõi">
      <Flex gap="large" wrap>
        {links
          .filter(([key]) => key in data)
          .map(([key, title, path]) => (
            <Link key={key} to={path}>
              <Tag color={data[key] ? 'orange' : 'green'}>{data[key]}</Tag> {title} →
            </Link>
          ))}
      </Flex>
    </Card>
  );
}
