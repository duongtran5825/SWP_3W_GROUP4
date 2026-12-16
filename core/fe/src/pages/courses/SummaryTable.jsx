import {
  ArrowRightOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  EditOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Avatar, Button, Flex, Space, Table, Tag, Typography } from 'antd';
import { Link } from 'react-router';
import { ROUTES } from '@/constants';
import { SUMMARY_LABELS } from '@/constants/courses';
import { formatDateTime } from '@/utils/format';

const columns = [
  {
    title: 'Khóa học',
    dataIndex: ['gymClass', 'name'],
    key: 'course',
    width: '26%',
    render: (name) => (
      <Typography.Text strong style={{ fontSize: 14, color: 'var(--scms-text)' }}>
        {name}
      </Typography.Text>
    ),
  },
  {
    title: 'HLV',
    key: 'trainer',
    width: '20%',
    render: (_, row) => (
      <Space size={8}>
        <Avatar
          size={24}
          style={{
            backgroundColor: 'var(--scms-soft-blue)',
            color: 'var(--scms-blue)',
            fontSize: 12,
            fontWeight: 600,
            border: '1px solid var(--scms-blue-border)',
          }}
        >
          {row.coach.fullName.trim().split(/\s+/).at(-1)[0]}
        </Avatar>
        <Typography.Text style={{ fontSize: 13, color: 'var(--scms-text)' }}>
          {row.coach.fullName}
        </Typography.Text>
      </Space>
    ),
  },
  {
    title: 'Hội viên',
    dataIndex: ['_count', 'items'],
    key: 'members',
    width: '14%',
    render: (count) => (
      <Tag
        style={{
          margin: 0,
          borderRadius: 12,
          background: 'var(--scms-surface-soft)',
          border: '1px solid var(--scms-border)',
          color: 'var(--scms-muted)',
          fontWeight: 500,
          fontSize: 12,
        }}
        icon={<UserOutlined style={{ color: 'var(--scms-muted)' }} />}
      >
        {count ?? 0} học viên
      </Tag>
    ),
  },
  {
    title: 'Trạng thái',
    dataIndex: 'status',
    key: 'status',
    width: '16%',
    render: (status) => (
      <Tag
        color={status === 'PUBLISHED' ? 'success' : undefined}
        icon={status === 'PUBLISHED' ? <CheckCircleOutlined /> : <EditOutlined />}
        style={
          status === 'PUBLISHED'
            ? { margin: 0, borderRadius: 12, fontWeight: 500 }
            : {
                margin: 0,
                borderRadius: 12,
                fontWeight: 500,
                background: 'var(--scms-surface-soft)',
                border: '1px solid var(--scms-border)',
                color: 'var(--scms-muted)',
              }
        }
      >
        {SUMMARY_LABELS[status] || status}
      </Tag>
    ),
  },
  {
    title: 'Hạn nộp',
    dataIndex: 'deadlineAt',
    key: 'deadline',
    width: '18%',
    render: (deadline, row) => {
      const isOverdue = deadline && new Date(deadline) < new Date();
      const color =
        isOverdue && row.status === 'DRAFT' ? 'var(--scms-danger)' : 'var(--scms-muted)';
      return (
        <Flex align="center" gap={6} style={{ fontSize: 13, color }}>
          <ClockCircleOutlined style={{ color }} />
          <span>{formatDateTime(deadline)}</span>
        </Flex>
      );
    },
  },
  {
    title: 'Thao tác',
    key: 'actions',
    width: '12%',
    render: (_, row) => (
      <Link to={ROUTES.COURSE_SUMMARY.replace(':id', row.classId)}>
        <Button
          className="scms-summary-action-btn"
          style={{ borderRadius: 8, fontWeight: 600 }}
          icon={<ArrowRightOutlined />}
          iconPosition="end"
        >
          Mở tổng kết
        </Button>
      </Link>
    ),
  },
];

export function SummaryTable({ query, table }) {
  return (
    <Table
      rowKey="id"
      columns={columns}
      dataSource={query.data?.data ?? []}
      loading={query.isPending}
      pagination={table.paginationProps(query.data?.meta)}
      onChange={table.onTableChange}
      scroll={{ x: true }}
      bordered
      size="small"
      className="scms-summaries-table"
    />
  );
}
