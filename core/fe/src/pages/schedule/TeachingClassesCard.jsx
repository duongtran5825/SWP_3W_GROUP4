import { TeamOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Alert, Button, Card, Table } from 'antd';
import { QUERY_KEYS } from '@/constants';
import { ClassStatusTag } from '@/pages/courses/ClassStatusTag';
import { listClasses } from '@/services/class.service';
import { buildRosterTarget } from '@/utils/classRoster';
import { formatDate } from '@/utils/format';

const ASSIGNED_CLASSES_PAGE_SIZE = 50;

function buildColumns(onOpenRoster) {
  return [
    { title: 'Lớp học', dataIndex: 'name' },
    { title: 'Bộ môn', dataIndex: ['subject', 'name'] },
    { title: 'Phòng tập', dataIndex: ['room', 'name'] },
    {
      title: 'Thời gian khóa',
      render: (_, item) => `${formatDate(item.startsOn)} – ${formatDate(item.endsOn)}`,
    },
    { title: 'Sĩ số', render: (_, item) => `${item.enrolledCount}/${item.capacity}` },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      render: (status) => <ClassStatusTag status={status} />,
    },
    {
      title: 'Học viên',
      key: 'roster',
      width: 150,
      render: (_, item) => (
        <Button
          size="small"
          icon={<TeamOutlined />}
          onClick={() => onOpenRoster(buildRosterTarget(item))}
        >
          Xem học viên
        </Button>
      ),
    },
  ];
}

/** Danh sách các lớp phụ trách giúp xem danh sách học viên kể cả tuần không có buổi học. */
export function TeachingClassesCard({ onOpenRoster }) {
  const query = useQuery({
    queryKey: [...QUERY_KEYS.CLASSES, 'teaching-roster-classes'],
    queryFn: () =>
      listClasses({ scope: 'management', page: 1, pageSize: ASSIGNED_CLASSES_PAGE_SIZE }),
  });

  return (
    <Card title="Lớp đang phụ trách">
      {query.isError ? (
        <Alert
          showIcon
          type="error"
          title="Không tải được danh sách lớp phụ trách"
          description={query.error.message}
          action={<Button onClick={() => query.refetch()}>Thử lại</Button>}
        />
      ) : (
        <Table
          rowKey="id"
          size="middle"
          columns={buildColumns(onOpenRoster)}
          dataSource={query.data?.data ?? []}
          loading={query.isFetching}
          pagination={{ hideOnSinglePage: true }}
          scroll={{ x: 760 }}
          locale={{ emptyText: 'Bạn chưa được phân công lớp học nào' }}
        />
      )}
    </Card>
  );
}
