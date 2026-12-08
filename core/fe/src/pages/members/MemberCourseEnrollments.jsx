import { Empty, Table, Typography } from 'antd';
import { StatusTag } from '@/components/common/StatusTag';
import { ENROLLMENT_STATUS_META } from '@/constants/classes';
import { formatDateTime } from '@/utils/format';

const ENROLLMENT_COLUMNS = [
  {
    title: 'Khóa học',
    key: 'gymClass',
    render: (_, enrollment) => (
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <Typography.Text strong>
          {enrollment.gymClass?.name || `Khóa học #${enrollment.classId}`}
        </Typography.Text>
        {enrollment.gymClass?.description && (
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {enrollment.gymClass.description}
          </Typography.Text>
        )}
      </div>
    ),
  },
  {
    title: 'Trạng thái',
    dataIndex: 'status',
    key: 'status',
    width: 170,
    render: (status) => <StatusTag value={status} meta={ENROLLMENT_STATUS_META} />,
  },
  {
    title: 'Ngày đăng ký',
    dataIndex: 'enrolledAt',
    key: 'enrolledAt',
    width: 150,
    render: (enrolledAt) => formatDateTime(enrolledAt) || '—',
  },
];

/** Danh sách các đăng ký khóa học của hội viên (Màn S22 - Task S1-49). */
export function MemberCourseEnrollments({ enrollments = [], loading = false }) {
  return (
    <Table
      rowKey="id"
      size="small"
      columns={ENROLLMENT_COLUMNS}
      dataSource={enrollments}
      loading={loading}
      pagination={false}
      scroll={{ x: 520 }}
      locale={{
        emptyText: (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="Hội viên chưa đăng ký khóa học nào"
          />
        ),
      }}
    />
  );
}
