import { Table } from 'antd';
import { generatePath, Link } from 'react-router';
import { ROUTES, TABLE } from '@/constants';
import { formatCurrency, formatDate } from '@/utils/format';
import { ClassStatusTag } from './ClassStatusTag';

const columns = [
  {
    title: 'Lớp học',
    dataIndex: 'name',
    render: (name, { id }) => (
      <Link to={generatePath(ROUTES.MANAGE_CLASS_DETAIL, { classId: String(id) })}>{name}</Link>
    ),
  },
  { title: 'Bộ môn', dataIndex: ['subject', 'name'] },
  { title: 'Phòng', dataIndex: ['room', 'name'] },
  { title: 'Bắt đầu', dataIndex: 'startsOn', render: (value) => formatDate(value) },
  { title: 'Học phí', dataIndex: 'price', render: (value) => formatCurrency(value) },
  { title: 'Đã đăng ký', render: (_, item) => `${item.enrolledCount}/${item.capacity}` },
  {
    title: 'Trạng thái',
    dataIndex: 'status',
    render: (status) => <ClassStatusTag status={status} />,
  },
];

/** Danh sách quản lý giữ cả lớp đã đóng, kết thúc và hủy theo bộ lọc. */
export function ManageClassTable({ items, meta, params, onPage, loading }) {
  return (
    <Table
      rowKey="id"
      columns={columns}
      dataSource={items}
      loading={loading}
      scroll={{ x: 760 }}
      locale={{ emptyText: 'Không có lớp phù hợp' }}
      pagination={{
        current: params.page,
        pageSize: params.pageSize,
        total: meta?.total ?? items.length,
        pageSizeOptions: TABLE.PAGE_SIZE_OPTIONS,
        showSizeChanger: true,
        onChange: onPage,
      }}
    />
  );
}
