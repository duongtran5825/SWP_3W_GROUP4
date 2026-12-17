import { ArrowRightOutlined, ClockCircleOutlined, TeamOutlined } from '@ant-design/icons';
import { Avatar, Empty, Table } from 'antd';
import { Link } from 'react-router';
import { StatusTag } from '@/components/common/StatusTag';
import { DATE_FORMATS, ROUTES, TABLE } from '@/constants';
import { SUMMARY_STATUS, SUMMARY_STATUS_META } from '@/constants/courses';
import { formatDate } from '@/utils/format';

function CoachCell({ name }) {
  const parts = name.trim().split(/\s+/);
  const initials = parts
    .slice(-2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase();
  return (
    <div className="scms-summary-coach">
      <Avatar size={32} aria-hidden="true">
        {initials}
      </Avatar>
      <span className="scms-summary-label">HLV</span>
      {name}
    </div>
  );
}

function DeadlineCell({ deadline, status }) {
  if (!deadline) return <span>Chưa có hạn nộp</span>;
  const overdue = status === SUMMARY_STATUS.DRAFT && new Date(deadline) < new Date();
  return (
    <time className="scms-summary-deadline" dateTime={deadline} data-overdue={overdue}>
      <span className="scms-summary-label">Hạn nộp</span>
      {formatDate(deadline)}
      <span>
        <ClockCircleOutlined aria-hidden="true" />
        {formatDate(deadline, DATE_FORMATS.TIME)}
        {overdue && ' · Quá hạn'}
      </span>
    </time>
  );
}

const columns = [
  {
    title: 'Khóa học',
    dataIndex: ['gymClass', 'name'],
    render: (name, row) => (
      <>
        <strong>{name}</strong>
        <div className="scms-summary-size">
          <TeamOutlined aria-hidden="true" /> {row._count?.items ?? 0} học viên
        </div>
      </>
    ),
  },
  {
    title: 'Huấn luyện viên',
    key: 'trainer',
    width: '24%',
    className: 'scms-summary-trainer',
    render: (_, row) => <CoachCell name={row.coach.fullName} />,
  },
  {
    title: 'Trạng thái',
    dataIndex: 'status',
    className: 'scms-summary-status',
    width: 140,
    render: (status) => <StatusTag value={status} meta={SUMMARY_STATUS_META} />,
  },
  {
    title: 'Hạn nộp',
    dataIndex: 'deadlineAt',
    className: 'scms-summary-due',
    width: 150,
    render: (deadline, row) => <DeadlineCell deadline={deadline} status={row.status} />,
  },
  {
    title: 'Thao tác',
    key: 'actions',
    className: 'scms-summary-action',
    width: 132,
    align: 'center',
    render: (_, row) => (
      <Link
        to={ROUTES.COURSE_SUMMARY.replace(':id', row.classId)}
        aria-label={`Mở tổng kết ${row.gymClass.name}`}
      >
        Mở tổng kết <ArrowRightOutlined aria-hidden="true" />
      </Link>
    ),
  },
];

export function SummaryTable({ query, table }) {
  const { data, meta } = query.data;
  return (
    <Table
      rowKey="id"
      columns={columns}
      dataSource={data}
      tableLayout="fixed"
      locale={{
        emptyText: (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="Không tìm thấy lớp học phù hợp."
          />
        ),
      }}
      pagination={{
        ...table.paginationProps(meta),
        hideOnSinglePage: meta.total <= TABLE.DEFAULT_PAGE_SIZE,
        responsive: true,
        showTotal: undefined,
      }}
      onChange={table.onTableChange}
      className="scms-responsive-table scms-summaries-table"
    />
  );
}
