import { CalendarOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { Empty } from 'antd';
import { DATE_FORMATS } from '@/constants';
import { SESSION_STATUS_META } from '@/constants/classes';
import { SESSION_STATUS, WEEKDAYS } from '@/constants/schedule';
import { formatDate } from '@/utils/format';
import { vietnamInput } from '@/utils/schedule';
import { ClassStatusTag } from './ClassStatusTag';
import './classSections.css';

function SessionRow({ session, number }) {
  const start = vietnamInput(session.startAt);
  const end = vietnamInput(session.endAt);
  const weekday = WEEKDAYS.find(({ value }) => value === start.day())?.label;
  return (
    <li className="scms-lesson" data-status={session.status}>
      <span className="scms-lesson-index">Buổi {String(number).padStart(2, '0')}</span>
      <time dateTime={session.startAt}>
        <strong>{formatDate(session.startAt)}</strong>
        <span>{weekday}</span>
      </time>
      <div className="scms-lesson-time">
        <ClockCircleOutlined />
        {start.format(DATE_FORMATS.TIME)} – {end.format(DATE_FORMATS.TIME)}
      </div>
      <span className="scms-lesson-duration">{end.diff(start, 'minute')} phút</span>
      <ClassStatusTag status={session.status} statuses={SESSION_STATUS_META} />
    </li>
  );
}

/** Hiển thị lịch theo giờ Việt Nam, giữ cả các buổi đã hủy. */
export function ClassSessionList({ sessions = [] }) {
  const completed = sessions.filter(({ status }) => status === SESSION_STATUS.COMPLETED).length;
  return (
    <section className="scms-class-section" aria-label="Lịch từng buổi">
      <header>
        <h3>
          <CalendarOutlined /> Lịch từng buổi <span>{sessions.length}</span>
        </h3>
        {sessions.length > 0 && <span>{completed} buổi đã diễn ra</span>}
      </header>
      {sessions.length ? (
        <ol>
          {sessions.map((session, index) => (
            <SessionRow key={session.id} session={session} number={index + 1} />
          ))}
        </ol>
      ) : (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Lớp chưa có buổi học" />
      )}
    </section>
  );
}
