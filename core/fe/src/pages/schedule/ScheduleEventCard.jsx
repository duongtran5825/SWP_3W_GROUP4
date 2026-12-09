import { ClockCircleOutlined, EnvironmentOutlined, UserOutlined } from '@ant-design/icons';
import { Button, Card, Tag } from 'antd';
import { generatePath, Link } from 'react-router';
import { DATE_FORMATS, ROUTES } from '@/constants';
import { SESSION_STATUS } from '@/constants/schedule';
import { vietnamInput } from '@/utils/schedule';
import { ScheduleStatusTag } from './ScheduleStatusTag';

function EventTags({ event }) {
  const changed = event.status === SESSION_STATUS.CANCELLED || Boolean(event.rescheduledAt);
  return (
    <div className="scms-calendar-event__tags">
      {event.subject && <Tag color="blue">{event.subject}</Tag>}
      <ScheduleStatusTag status={event.status} endAt={event.endAt} />
      {event.enrollmentStatus && <ScheduleStatusTag status={event.enrollmentStatus} />}
      {changed && <Tag color="orange">Lịch đã thay đổi / hủy</Tag>}
    </div>
  );
}

/** Thời gian gọn trong cột ngày; liên kết tới chi tiết lớp hiện có nếu server trả classId. */
export function ScheduleEventCard({ event, kind }) {
  const hasEnded = event.status === SESSION_STATUS.SCHEDULED && new Date(event.endAt) < new Date();
  const detailPath = event.classId
    ? generatePath(kind === 'management' ? ROUTES.MANAGE_CLASS_DETAIL : ROUTES.OPEN_CLASS_DETAIL, {
        classId: String(event.classId),
      })
    : null;

  return (
    <Card
      size="small"
      className={`scms-calendar-event ${hasEnded ? 'scms-calendar-event--past' : ''}`}
    >
      <div className="scms-calendar-event__time">
        <ClockCircleOutlined aria-hidden />
        <span>
          {vietnamInput(event.startAt).format(DATE_FORMATS.TIME)} –{' '}
          {vietnamInput(event.endAt).format(DATE_FORMATS.TIME)}
        </span>
      </div>
      <strong className="scms-calendar-event__title">{event.className}</strong>
      <EventTags event={event} />
      {event.room && (
        <div className="scms-calendar-event__meta">
          <EnvironmentOutlined aria-hidden />
          <span title={event.room}>{event.room}</span>
        </div>
      )}
      {kind !== 'teaching' && event.coach && (
        <div className="scms-calendar-event__meta scms-calendar-event__coach">
          <UserOutlined aria-hidden />
          <span title={event.coach}>{event.coach}</span>
        </div>
      )}
      {detailPath && (
        <div className="scms-calendar-event__actions">
          <Link to={detailPath}>
            <Button>Chi tiết lớp</Button>
          </Link>
        </div>
      )}
    </Card>
  );
}
