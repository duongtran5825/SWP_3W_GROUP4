import { Descriptions, Drawer, Typography } from 'antd';
import { formatDateTime } from '@/utils/format';
import { ScheduleStatusTag } from './ScheduleStatusTag';
import { SessionExcuseActions } from './SessionExcuseActions';

/** Xem chi tiết buổi từ chính dữ liệu lịch mà máy chủ đã trả theo quyền. */
export function ScheduleSessionDetail({ session, own, onClose }) {
  if (!session) return null;

  return (
    <Drawer title="Chi tiết buổi học" open onClose={onClose}>
      <Descriptions
        column={1}
        items={[
          { key: 'class', label: 'Lớp học', children: session.className },
          { key: 'subject', label: 'Bộ môn', children: session.subject },
          { key: 'instructor', label: 'Huấn luyện viên', children: session.coach },
          { key: 'room', label: 'Phòng', children: session.room },
          { key: 'start', label: 'Bắt đầu', children: formatDateTime(session.startAt) },
          { key: 'end', label: 'Kết thúc', children: formatDateTime(session.endAt) },
          {
            key: 'status',
            label: 'Trạng thái',
            children: <ScheduleStatusTag status={session.status} endAt={session.endAt} />,
          },
          ...(own && session.enrollmentStatus
            ? [
                {
                  key: 'enrollment',
                  label: 'Đăng ký',
                  children: <ScheduleStatusTag status={session.enrollmentStatus} />,
                },
              ]
            : []),
          ...(own
            ? [
                {
                  key: 'attendance',
                  label: 'Điểm danh',
                  children: session.attendanceStatus ? (
                    <ScheduleStatusTag status={session.attendanceStatus} />
                  ) : (
                    'Chưa điểm danh'
                  ),
                },
              ]
            : []),
        ]}
      />
      {session.description && <Typography.Paragraph>{session.description}</Typography.Paragraph>}
      {own && <SessionExcuseActions key={session.id} session={session} />}
    </Drawer>
  );
}
