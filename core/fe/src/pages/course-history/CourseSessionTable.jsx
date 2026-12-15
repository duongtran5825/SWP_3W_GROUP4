import { Rate, Table, Tag } from 'antd';
import { DATE_FORMATS } from '@/constants';
import { SESSION_STATUS } from '@/constants/schedule';
import { formatDate, formatDateTime } from '@/utils/format';
import { sessionAttendance } from '@/utils/courseHistory';
import './courseSessions.css';

function SessionTime({ session }) {
  const { number, startAt, endAt, status } = session;
  const day = formatDate(startAt);
  const end =
    day === formatDate(endAt) ? formatDate(endAt, DATE_FORMATS.TIME) : formatDateTime(endAt);
  return (
    <div className="scms-session-time">
      <strong>Buổi {number}</strong>
      <span>{day}</span>
      <span>
        {formatDate(startAt, DATE_FORMATS.TIME)} – {end}
      </span>
      {status === SESSION_STATUS.CANCELLED && session.attendance && <Tag>Buổi đã hủy</Tag>}
    </div>
  );
}

function Feedback({ feedback }) {
  return (
    <div className="scms-session-feedback">
      {feedback?.result && <strong>{feedback.result}</strong>}
      <span>{feedback?.note || 'Chưa có nhận xét'}</span>
      {feedback?.author?.fullName && <small>Người nhận xét · {feedback.author.fullName}</small>}
    </div>
  );
}

/** Giữ nhận xét và tác giả trong cùng một ô để dành chỗ cho nội dung dài. */
export function CourseSessionTable({ sessions, asOf }) {
  return (
    <Table
      rowKey="id"
      className="scms-course-session-history"
      dataSource={sessions}
      pagination={false}
      tableLayout="fixed"
      columns={[
        {
          title: 'Buổi học',
          width: '18%',
          render: (_, session) => <SessionTime session={session} />,
        },
        {
          title: 'Huấn luyện viên',
          width: '17%',
          render: (_, session) => (
            <>
              <small className="scms-session-label">HLV · </small>
              {session.coach?.fullName ?? 'Chưa phân công'}
            </>
          ),
        },
        {
          title: 'Điểm danh',
          width: '16%',
          render: (_, session) => {
            const status = sessionAttendance(session, asOf);
            return <Tag color={status.color}>{status.label}</Tag>;
          },
        },
        {
          title: 'Đánh giá',
          width: '15%',
          render: (_, { feedback }) =>
            feedback?.rating ? (
              <Rate disabled value={feedback.rating} aria-label={feedback.rating + ' trên 5 sao'} />
            ) : (
              'Chưa đánh giá'
            ),
        },
        {
          title: 'Nhận xét của HLV',
          className: 'scms-session-note',
          render: (_, session) => <Feedback feedback={session.feedback} />,
        },
      ]}
    />
  );
}
