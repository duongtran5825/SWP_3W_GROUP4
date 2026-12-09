import { Card, Empty, Pagination, Table, Typography } from 'antd';
import { generatePath, Link } from 'react-router';
import { ROUTES, TABLE } from '@/constants';
import { formatCurrency, formatDate } from '@/utils/format';
import { ClassStatusTag } from './ClassStatusTag';
import { ManageClassActions } from './ManageClassActions';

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
  {
    title: 'Thao tác',
    key: 'actions',
    width: 110,
    render: (_, item) => <ManageClassActions item={item} compact />,
  },
];

/** Danh sách quản lý giữ cả lớp đã đóng, kết thúc và hủy theo bộ lọc. */
export function ManageClassTable({ items, meta, params, onPage, loading }) {
  return (
    <>
      <Card className="scms-data-card scms-responsive-table__desktop">
        <Table
          className="scms-data-table"
          rowKey="id"
          size="middle"
          columns={columns}
          dataSource={items}
          loading={loading}
          scroll={{ x: 880 }}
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
      </Card>
      <div className="scms-mobile-records">
        {items.length
          ? items.map((item) => (
              <Card key={item.id} size="small" className="scms-mobile-record">
                <div className="scms-mobile-record__heading">
                  <Link
                    className="scms-mobile-record__title"
                    to={generatePath(ROUTES.MANAGE_CLASS_DETAIL, { classId: String(item.id) })}
                  >
                    {item.name}
                  </Link>
                  <ClassStatusTag status={item.status} />
                </div>
                <div className="scms-mobile-record__fields">
                  <Field label="Bộ môn" value={item.subject?.name} />
                  <Field label="Phòng" value={item.room?.name} />
                  <Field label="Bắt đầu" value={formatDate(item.startsOn)} />
                  <Field label="Đã đăng ký" value={`${item.enrolledCount}/${item.capacity}`} />
                  <Field label="Học phí" value={formatCurrency(item.price)} />
                </div>
                <div className="scms-mobile-record__actions">
                  <ManageClassActions item={item} compact />
                </div>
              </Card>
            ))
          : !loading && <Empty description="Không có lớp phù hợp" />}
        <Pagination
          size="small"
          current={params.page}
          pageSize={params.pageSize}
          total={meta?.total ?? items.length}
          onChange={onPage}
          showSizeChanger={false}
          hideOnSinglePage
          className="scms-mobile-records__pagination"
        />
      </div>
    </>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <span className="scms-mobile-record__field-label">{label}</span>
      <Typography.Text className="scms-mobile-record__field-value">{value || '—'}</Typography.Text>
    </div>
  );
}
