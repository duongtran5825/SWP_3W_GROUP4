import { CalendarOutlined } from '@ant-design/icons';
import { VIETNAM_TIME_ZONE } from '@/constants';
import { vietnamInput } from '@/utils/schedule';
import { ScheduleList } from './ScheduleList';

const weekdayFormat = new Intl.DateTimeFormat('vi-VN', {
  weekday: 'long',
  timeZone: VIETNAM_TIME_ZONE,
});

/** Ngày trống giữ bố cục gọn; ngày hiện tại được nhận diện theo giờ Việt Nam. */
export function ScheduleDay({ day, events, kind, actions }) {
  const isToday = day.isSame(vietnamInput(new Date()), 'day');
  const weekday = weekdayFormat.format(day.toDate());
  return (
    <section className={`scms-schedule-day ${isToday ? 'scms-schedule-day--today' : ''}`}>
      <header className="scms-schedule-day__header">
        <div>
          <span>{weekday.charAt(0).toLocaleUpperCase('vi-VN') + weekday.slice(1)}</span>
          <strong>{day.format('DD/MM')}</strong>
        </div>
        {isToday ? (
          <span className="scms-schedule-day__today">Hôm nay</span>
        ) : (
          events.length > 0 && (
            <span className="scms-schedule-day__count">{events.length} buổi</span>
          )
        )}
      </header>
      {events.length ? (
        <ScheduleList kind={kind} events={events} actions={actions} />
      ) : (
        <div className="scms-schedule-day__empty">
          <CalendarOutlined aria-hidden />
          <span>Không có buổi học</span>
        </div>
      )}
    </section>
  );
}
