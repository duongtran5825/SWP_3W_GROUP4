import {
  ArrowUpOutlined,
  ClockCircleOutlined,
  EnvironmentOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Button, Card, Tag } from 'antd';
import { generatePath, Link } from 'react-router';
import { DATE_FORMATS, ROUTES } from '@/constants';
import { ENROLLMENT_STATUS, SESSION_STATUS } from '@/constants/schedule';
import { vietnamInput } from '@/utils/schedule';
import { ScheduleStatusTag } from './ScheduleStatusTag';
import { SessionExcuseActions } from './SessionExcuseActions';

const detailPaths = {
  management: ROUTES.MANAGE_CLASS_DETAIL,
  teaching: ROUTES.TEACHING_CLASS_DETAIL,
  own: ROUTES.OPEN_CLASS_DETAIL,
};

// Thẻ chỉ nêu trạng thái cần chú ý nhất. Chi tiết buổi vẫn có đủ thông tin đăng ký và điểm danh.
function eventStatus(event, kind) {
  const own = kind === 'own';
  if (
    event.status === SESSION_STATUS.CANCELLED ||
    (own && event.enrollmentStatus === ENROLLMENT_STATUS.CANCELLED)
  )
    return SESSION_STATUS.CANCELLED;
  if (own && event.attendanceStatus) return event.attendanceStatus;
  if (event.status === SESSION_STATUS.COMPLETED || new Date(event.endAt) <= new Date())
    return SESSION_STATUS.COMPLETED;
  return own && event.enrollmentStatus ? event.enrollmentStatus : event.status;
}

function EventActions({ event, kind, actions }) {
  const detailPath = event.classId
    ? generatePath(detailPaths[kind], { classId: String(event.classId) })
    : null;
  return (
    <div className="scms-calendar-event__actions">
      {detailPath && (
        <Link
          className="scms-calendar-class-link"
          to={detailPath}
          state={actions.backState}
          title="Chi tiết lớp"
          aria-label="Chi tiết lớp"
        >
          <span>
            Chi tiết<span className="scms-calendar-link-suffix"> lớp</span>
          </span>
          <ArrowUpOutlined aria-hidden rotate={45} />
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
  const status = eventStatus(event, kind);
  const startTime = vietnamInput(event.startAt).format(DATE_FORMATS.TIME);

  return (
    <Card size="small" className="scms-calendar-event" data-status={status}>
      <div className="scms-calendar-event__time">
        <ClockCircleOutlined aria-hidden />
        <span>
          {startTime} – {vietnamInput(event.endAt).format(DATE_FORMATS.TIME)}
        </span>
      </div>
      <Button
        type="text"
        className="scms-calendar-title-button"
        title="Xem chi tiết buổi học"
        aria-label={`Xem buổi ${event.className} lúc ${startTime}`}
        onClick={() => actions.onDetail(event)}
      >
        {event.className}
      </Button>
      <div className="scms-calendar-event__info">
        {event.room && (
          <div className="scms-calendar-event__meta">
            <EnvironmentOutlined aria-hidden />
            <span title={event.room}>{event.room}</span>
          </div>
        )}
        {kind !== 'teaching' && event.coach && (
          <div className="scms-calendar-event__meta">
            <UserOutlined aria-hidden />
            <span title={event.coach}>{event.coach}</span>
          </div>
        )}
      </div>
      <div className="scms-calendar-event__tags">
        <ScheduleStatusTag status={status} />
        {event.rescheduledAt && status !== SESSION_STATUS.CANCELLED && (
          <Tag color="orange">Đã đổi lịch</Tag>
        )}
      </div>
      <EventActions event={event} kind={kind} actions={actions} />
    </Card>
  );
}
