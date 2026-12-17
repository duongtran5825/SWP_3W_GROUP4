import { Flex, Table, Typography } from 'antd';
import { CheckCircleOutlined, ClockCircleOutlined, UserOutlined } from '@ant-design/icons';
import { FeedbackText, RatingScore } from '@/components/common/RatingFeedback';
import { StatusTag } from '@/components/common/StatusTag';
import { ATTENDANCE_STATUS, ATTENDANCE_STATUS_META } from '@/constants/attendance';
import { SPACING } from '@/theme/theme';
import { formatDateTime } from '@/utils/format';

function SessionCell({ session }) {
  return (
    <Flex vertical gap={SPACING.XS}>
      <strong>{session.gymClass.name}</strong>
      <Flex align="center" gap={SPACING.XS} className="scms-progress-time">
        <ClockCircleOutlined />
        {formatDateTime(session.startAt)}
      </Flex>
    </Flex>
  );
}

function ResultCell({ row }) {
  if (row.note && /vắng|nghỉ|không tham gia/i.test(row.note)) {
    return <StatusTag value={ATTENDANCE_STATUS.ABSENT} meta={ATTENDANCE_STATUS_META} />;
  }
  return (
    <Flex gap={SPACING.SM} className="scms-progress-result">
      <CheckCircleOutlined aria-hidden="true" />
      <FeedbackText>{row.result || 'Đã tham gia'}</FeedbackText>
    </Flex>
  );
}

function getColumns(teaching) {
  return [
    {
      title: 'Buổi học',
      dataIndex: 'session',
      width: teaching ? '23%' : '29%',
      render: (session) => <SessionCell session={session} />,
    },
    {
      title: 'Học viên',
      dataIndex: ['member', 'fullName'],
      hidden: !teaching,
      width: '18%',
      render: (name) => (
        <Flex align="center" gap={SPACING.SM} className="scms-progress-member">
          <UserOutlined aria-hidden="true" />
          {name}
        </Flex>
      ),
    },
    {
      title: 'Đánh giá',
      dataIndex: 'rating',
      className: 'scms-progress-rating',
      width: 100,
      align: 'center',
      render: (rating) => <RatingScore rating={rating} />,
    },
    {
      title: 'Kết quả',
      key: 'result',
      width: teaching ? '21%' : '25%',
      render: (_, row) => <ResultCell row={row} />,
    },
    {
      title: 'Nhận xét HLV',
      dataIndex: 'note',
      render: (note) => (
        <>
          <strong className="scms-progress-note-label">Nhận xét HLV</strong>
          {note ? (
            <FeedbackText rows={4}>{note}</FeedbackText>
          ) : (
            <Typography.Text type="secondary">Không có ghi chú</Typography.Text>
          )}
        </>
      ),
    },
  ];
}

export function ProgressHistoryTable({ rows, teaching }) {
  return (
    <Table
      rowKey="id"
      dataSource={rows}
      tableLayout="fixed"
      pagination={{
        defaultPageSize: 10,
        pageSizeOptions: [10, 20, 50],
        hideOnSinglePage: true,
        responsive: true,
      }}
      className="scms-responsive-table scms-progress-table"
      columns={getColumns(teaching)}
    />
  );
}
