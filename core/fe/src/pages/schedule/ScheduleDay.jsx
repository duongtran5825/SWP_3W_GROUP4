import { Button } from 'antd';
import { VIETNAM_TIME_ZONE } from '@/constants';
import { vietnamInput } from '@/utils/schedule';
import { ScheduleList } from './ScheduleList';

const weekdayFormat = new Intl.DateTimeFormat('vi-VN', {
  weekday: 'long',
  timeZone: VIETNAM_TIME_ZONE,
});

/** Bấm vào tiêu đề ngày trong lịch tuần để xem riêng các buổi của ngày đó. */
export function ScheduleDay({ day, events, kind, actions, onSelect }) {
  const isToday = day.isSame(vietnamInput(new Date()), 'day');
  const name = weekdayFormat.format(day.toDate());
  const weekday = name.charAt(0).toLocaleUpperCase('vi-VN') + name.slice(1);
  const date = day.format('DD/MM/YYYY');
  const count = events.length ? `${events.length} buổi` : 'Lịch trống';
  const heading = (
    <span className="scms-schedule-day__heading">
      <time dateTime={day.format('YYYY-MM-DD')}>{day.format('DD')}</time>
      <span className="scms-schedule-day__label">
        <strong>{weekday}</strong>
        <span>{count}</span>
      </span>
      {isToday && <span className="scms-schedule-day__today">Hôm nay</span>}
    </span>
  );

  return (
    <section
      className="scms-schedule-day"
      aria-label={`${weekday}, ${date}`}
      aria-current={isToday ? 'date' : undefined}
      data-empty={!events.length}
    >
      {onSelect ? (
        <Button
          type="text"
          className="scms-schedule-day__header"
          aria-label={`Xem lịch ${weekday}, ${date}${isToday ? ', hôm nay' : ''}, ${count}`}
          title={`Xem lịch ngày ${date}`}
          onClick={() => onSelect(day)}
        >
          {heading}
        </Button>
      ) : (
        <header className="scms-schedule-day__header">{heading}</header>
      )}
      {events.length > 0 && <ScheduleList kind={kind} events={events} actions={actions} />}
    </section>
  );
}
