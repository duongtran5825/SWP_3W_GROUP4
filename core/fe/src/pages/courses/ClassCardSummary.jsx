import { CalendarOutlined, EnvironmentOutlined, UserOutlined } from '@ant-design/icons';
import { PERMISSIONS as P } from '@scms/shared';
import { createSearchParams, Link } from 'react-router';
import { ROUTES } from '@/constants';
import { usePermission } from '@/hooks/usePermission';
import { CoachAvatar } from '../members/Portrait';
import { formatCurrency, formatDate } from '@/utils/format';

const shortDays = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

function groupSlots(slots) {
  const groups = new Map();
  for (const { startTime, endTime, dayOfWeek } of slots ?? []) {
    if (!startTime || !endTime || !shortDays[dayOfWeek]) continue;
    const time = `${startTime}–${endTime}`;
    if (!groups.has(time)) groups.set(time, new Set());
    groups.get(time).add(shortDays[dayOfWeek]);
  }
  return [...groups];
}

export function CoursePrice({ item }) {
  if (Number(item.price) === 0) return <div>Học phí: Miễn phí</div>;
  const partial = item.remainingSessions > 0 && item.remainingSessions < item.totalSessions;
  const price = formatCurrency(partial ? item.priceForRemaining : item.price);
  const sessions = partial
    ? ` cho ${item.remainingSessions} buổi còn lại`
    : item.totalSessions && ` / ${item.totalSessions} buổi`;
  return (
    <strong>
      Học phí: {price}
      {sessions || ''}
    </strong>
  );
}

export function CoachName({ coach }) {
  const { can } = usePermission();
  if (!can(P.COACH_PROFILE_READ)) return coach.fullName;
  const search = createSearchParams({ search: coach.fullName }).toString();
  return <Link to={{ pathname: ROUTES.COACHES, search }}>{coach.fullName}</Link>;
}

/** Giờ học, ngày, địa điểm và học phí trình bày theo thẻ của lịch trung tâm. */
export function ClassCardSummary({ item, management, separatePrice = false }) {
  return (
    <div className="scms-class-card__summary">
      <div className="scms-class-card__schedule">
        {groupSlots(item.weeklySchedule).map(([time, days]) => (
          <div className="scms-class-card__slot" key={time}>
            <strong>{time}</strong>
            <span>
              <CalendarOutlined aria-hidden /> {[...days].join(', ')}
            </span>
          </div>
        ))}
        <span>
          {formatDate(item.startsOn)} – {formatDate(item.endsOn)}
        </span>
      </div>
      <div className="scms-class-card__details">
        {item.room?.name && (
          <div className="scms-class-card__meta">
            <EnvironmentOutlined aria-hidden /> <span>{item.room.name}</span>
          </div>
        )}
        {item.coach?.fullName && (
          <div className="scms-class-card__meta">
            {management ? <CoachAvatar coach={item.coach} /> : <UserOutlined aria-hidden />}{' '}
            <span>
              <CoachName coach={item.coach} />
            </span>
          </div>
        )}
        {!management && item.description && (
          <p className="scms-class-card__description">{item.description}</p>
        )}
        {!separatePrice && <CoursePrice item={item} />}
      </div>
    </div>
  );
}
