import { ScheduleEventCard } from './ScheduleEventCard';

/** Danh sách buổi của một ngày, phòng/HLV lấy snapshot của buổi. */
export function ScheduleList({ events, kind }) {
  return (
    <div className="scms-calendar-events">
      {events.map((event) => (
        <ScheduleEventCard key={event.id} kind={kind} event={event} />
      ))}
    </div>
  );
}
