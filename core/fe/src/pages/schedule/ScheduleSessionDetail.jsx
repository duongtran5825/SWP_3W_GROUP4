import { Descriptions, Drawer, Typography } from 'antd';
import { StatusTag } from '@/components/common/StatusTag';
import { ATTENDANCE_STATUS_META } from '@/constants/attendance';
import { SESSION_STATUS_META } from '@/constants/classes';
import { ClassStatusTag } from '@/pages/courses/ClassStatusTag';
import { formatDateTime } from '@/utils/format';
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
            children: <ClassStatusTag status={session.status} statuses={SESSION_STATUS_META} />,
          },
          ...(own
            ? [
                {
                  key: 'attendance',
                  label: 'Điểm danh',
                  children: session.attendanceStatus ? (
                    <StatusTag value={session.attendanceStatus} meta={ATTENDANCE_STATUS_META} />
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
