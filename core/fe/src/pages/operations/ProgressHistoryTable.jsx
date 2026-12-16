import { Avatar, Flex, Rate, Space, Table, Tag, Typography } from 'antd';
import { CheckCircleOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { formatDateTime } from '@/utils/format';

function SessionCell({ row }) {
  return (
    <Flex vertical gap={2}>
      <Typography.Text strong style={{ fontSize: 13.5, color: 'var(--scms-text)' }}>
        {row.session.gymClass.name}
      </Typography.Text>
      <Flex align="center" gap={4} style={{ fontSize: 12, color: 'var(--scms-muted)' }}>
        <ClockCircleOutlined style={{ color: 'var(--scms-subtle)' }} />
        <span>{formatDateTime(row.session.startAt)}</span>
      </Flex>
    </Flex>
  );
}

function MemberCell({ row }) {
  return (
    <Space gap={8}>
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
        {row.member.fullName.trim().split(/\s+/).at(-1)[0]}
      </Avatar>
      <Typography.Text style={{ fontSize: 13, color: 'var(--scms-text)' }}>
        {row.member.fullName}
      </Typography.Text>
    </Space>
  );
}

function RatingCell({ row }) {
  if (!row.rating) {
    return (
      <Tag
        style={{
          fontSize: 11,
          borderRadius: 10,
          background: 'var(--scms-surface-soft)',
          color: 'var(--scms-subtle)',
        }}
      >
        Chưa đánh giá
      </Tag>
    );
  }
  return (
    <Flex align="center" gap={6}>
      <Rate disabled value={row.rating} style={{ fontSize: 13, color: 'var(--scms-blue)' }} />
      <Typography.Text strong style={{ fontSize: 12, color: 'var(--scms-blue)' }}>
        ({row.rating}/5)
      </Typography.Text>
    </Flex>
  );
}

function ResultCell({ row }) {
  const isAbsent = Boolean(row.note && /vắng|nghỉ|không tham gia/i.test(row.note));
  if (isAbsent) {
    return (
      <Tag
        style={{
          margin: 0,
          borderRadius: 12,
          fontWeight: 500,
          background: 'var(--scms-surface-soft)',
          border: '1px solid var(--scms-border)',
          color: 'var(--scms-muted)',
        }}
      >
        Vắng mặt
      </Tag>
    );
  }
  return (
    <Tag
      color="blue"
      icon={<CheckCircleOutlined />}
      style={{ margin: 0, borderRadius: 12, fontWeight: 500 }}
    >
      {row.result || 'Đã tham gia'}
    </Tag>
  );
}

function NoteCell({ row }) {
  if (!row.note) {
    return (
      <Typography.Text
        type="secondary"
        style={{ fontStyle: 'italic', color: 'var(--scms-subtle)', fontSize: 12 }}
      >
        Không có ghi chú
      </Typography.Text>
    );
  }
  return <div className="scms-progress-note-bubble">{row.note}</div>;
}

function getColumns(teaching) {
  return [
    {
      title: 'Buổi học',
      key: 'session',
      width: '26%',
      render: (_, row) => <SessionCell row={row} />,
    },
    ...(teaching
      ? [
          {
            title: 'Học viên',
            key: 'member',
            width: '20%',
            render: (_, row) => <MemberCell row={row} />,
          },
        ]
      : []),
    {
      title: 'Đánh giá',
      key: 'rating',
      width: '18%',
      render: (_, row) => <RatingCell row={row} />,
    },
    {
      title: 'Kết quả',
      key: 'result',
      width: '16%',
      render: (_, row) => <ResultCell row={row} />,
    },
    {
      title: 'Nhận xét HLV',
      key: 'note',
      width: '20%',
      render: (_, row) => <NoteCell row={row} />,
    },
  ];
}

export function ProgressHistoryTable({ rows, teaching }) {
  return (
    <Table
      rowKey="id"
      dataSource={rows}
      scroll={{ x: 780 }}
      pagination={{ pageSize: 10, hideOnSinglePage: true }}
      bordered
      size="small"
      className="scms-progress-table"
      columns={getColumns(teaching)}
    />
  );
}
