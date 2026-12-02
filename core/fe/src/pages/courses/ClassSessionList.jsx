import { Card, Table } from 'antd';
import { DATE_FORMATS } from '@/constants';
import { SESSION_STATUS_META } from '@/constants/classes';
import { formatDate, formatDateTime } from '@/utils/format';
import { ClassStatusTag } from './ClassStatusTag';

const columns = [
  { title: 'Buổi', render: (_, __, index) => index + 1 },
  { title: 'Bắt đầu', dataIndex: 'startAt', render: formatDateTime },
  {
    title: 'Kết thúc',
    dataIndex: 'endAt',
    render: (endAt) => formatDate(endAt, DATE_FORMATS.TIME),
  },
  {
    title: 'Trạng thái',
    dataIndex: 'status',
    render: (status) => <ClassStatusTag status={status} statuses={SESSION_STATUS_META} />,
  },
];

/** Hiển thị lịch từng buổi, kể cả các buổi đã hủy. */
export function ClassSessionList({ sessions = [] }) {
  return (
    <Card title="Lịch từng buổi">
      <Table
        rowKey="id"
        size="small"
        columns={columns}
        dataSource={sessions}
        pagination={false}
        scroll={{ x: 500 }}
        locale={{ emptyText: 'Lớp chưa có buổi học' }}
      />
    </Card>
  );
}
