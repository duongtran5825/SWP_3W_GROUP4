import { ClockCircleOutlined, EnvironmentOutlined, UserOutlined } from '@ant-design/icons';
import { Button, Card, Tag } from 'antd';
import { generatePath, Link } from 'react-router';
import { StatusTag } from '@/components/common/StatusTag';
import { DATE_FORMATS, ROUTES } from '@/constants';
import { ATTENDANCE_STATUS_META } from '@/constants/attendance';
import { SESSION_STATUS } from '@/constants/schedule';
import { vietnamInput } from '@/utils/schedule';
import { ScheduleStatusTag } from './ScheduleStatusTag';
import { SessionExcuseActions } from './SessionExcuseActions';

const detailPaths = {
  management: ROUTES.MANAGE_CLASS_DETAIL,
  teaching: ROUTES.TEACHING_CLASS_DETAIL,
  own: ROUTES.OPEN_CLASS_DETAIL,
};

function EventTags({ event, kind }) {
  const changed = event.status === SESSION_STATUS.CANCELLED || Boolean(event.rescheduledAt);
  const personal = kind !== 'management';
  return (
    <div className="scms-calendar-event__tags">
      {personal && event.subject && <Tag color="blue">{event.subject}</Tag>}
      <ScheduleStatusTag status={event.status} endAt={event.endAt} />
      {personal && event.enrollmentStatus && <ScheduleStatusTag status={event.enrollmentStatus} />}
      {personal && event.attendanceStatus && (
        <StatusTag value={event.attendanceStatus} meta={ATTENDANCE_STATUS_META} />
      )}
      {changed && <Tag color="orange">Lịch đã thay đổi / hủy</Tag>}
    </div>
  );
}

function EventActions({ event, kind, actions }) {
  const detailPath = event.classId
    ? generatePath(detailPaths[kind], { classId: String(event.classId) })
    : null;
  return (
    <div className="scms-calendar-event__actions">
      {detailPath && (
        <Link className="scms-calendar-class-link" to={detailPath} state={actions.backState}>
          Chi tiết lớp
        </Link>
      )}
      {actions.canAttend(event) && (
        <Button type="primary" onClick={() => actions.onAttendance(event)}>
          Điểm danh
        </Button>
      )}
      {kind === 'own' && (event.canExcuse || event.canCancelExcuse) && (
        <SessionExcuseActions session={event} compact />
      )}
    </div>
  );
}

/** Thông tin từng buổi và các thao tác hợp lệ trong phạm vi lịch đang mở. */
export function ScheduleEventCard({ event, kind, actions }) {
  const hasEnded =
    event.status === SESSION_STATUS.COMPLETED ||
    (event.status === SESSION_STATUS.SCHEDULED && new Date(event.endAt) < new Date());
  const startTime = vietnamInput(event.startAt).format(DATE_FORMATS.TIME);

  return (
    <Card
      size="small"
      className={`scms-calendar-event ${hasEnded ? 'scms-calendar-event--past' : ''}`}
    >
      <div className="scms-calendar-event__time">
        <ClockCircleOutlined aria-hidden />
        <span>
          {startTime} – {vietnamInput(event.endAt).format(DATE_FORMATS.TIME)}
        </span>
      </div>
      <strong className="scms-calendar-event__title">
        <Button
          type="text"
          className="scms-calendar-title-button"
          title="Xem chi tiết buổi học"
          aria-label={`Xem buổi ${event.className} lúc ${startTime}`}
          onClick={() => actions.onDetail(event)}
        >
          {event.className}
        </Button>
      </strong>
      <EventTags event={event} kind={kind} />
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
      <EventActions event={event} kind={kind} actions={actions} />
    </Card>
  );
}
