import { StudentLink } from '@/pages/members/StudentLink';
import { useQuery } from '@tanstack/react-query';
import { Card, Table } from 'antd';
import { PERMISSIONS as P } from '@scms/shared';
import { QUERY_KEYS } from '@/constants';
import { ENROLLMENT_STATUS_META } from '@/constants/classes';
import { usePermission } from '@/hooks/usePermission';
import { getClassRoster } from '@/services/class.service';
import { formatDateTime } from '@/utils/format';
import { ClassQueryState } from './ClassQueryState';
import { ClassStatusTag } from './ClassStatusTag';

const columns = [
  { title: 'Họ và tên', render: (_, { member }) => <StudentLink member={member} /> },
  { title: 'Email', dataIndex: ['member', 'email'] },
  { title: 'Điện thoại', dataIndex: ['member', 'phone'] },
  { title: 'Ngày đăng ký', dataIndex: 'enrolledAt', render: formatDateTime },
  {
    title: 'Trạng thái đăng ký',
    dataIndex: 'status',
    render: (status) => <ClassStatusTag status={status} statuses={ENROLLMENT_STATUS_META} />,
  },
];

/** Lấy danh sách học viên riêng, API kiểm tra quyền và phạm vi lớp. */
export function ManagedClassRoster({ classId, embedded = false }) {
  const { can } = usePermission();
  const allowed = can(P.CLASS_READ_ALL, P.CLASS_VIEW_ROSTER, P.SCHEDULE_VIEW_TEACHING);
  const query = useQuery({
    queryKey: [...QUERY_KEYS.CLASSES, 'roster', classId],
    queryFn: () => getClassRoster(classId),
    enabled: allowed,
  });
  if (!allowed) return null;

  const roster = (
    <ClassQueryState query={query}>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={query.data?.data?.items ?? []}
        pagination={embedded ? false : { hideOnSinglePage: true }}
        locale={{ emptyText: 'Chưa có học viên đăng ký' }}
        scroll={{ x: 720 }}
      />
    </ClassQueryState>
  );
  return embedded ? roster : <Card title="Danh sách học viên">{roster}</Card>;
}
