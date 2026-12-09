import { Alert, Button, Empty, Grid, Spin } from 'antd';
import { Link } from 'react-router';
import { ROUTES } from '@/constants';
import { SCHEDULE_UI } from '@/constants/schedule';
import { vietnamInput } from '@/utils/schedule';
import { ScheduleDay } from './ScheduleDay';
import { ScheduleToolbar } from './ScheduleToolbar';
import { useScheduleCalendar } from './useScheduleCalendar';
import './calendarExperience.css';
import './scheduleLayout.css';

/** Lịch ngày/tuần trực quan cho hội viên, HLV và quản lý. */
export function ScheduleCalendar({ kind }) {
  const calendar = useScheduleCalendar(kind);
  const screens = Grid.useBreakpoint();
  const compact = calendar.mode === 'week' && screens.lg;
  const days = calendar.days.map((day) => {
    const date = day.format(SCHEDULE_UI.DATE_PATTERN);
    const events = calendar.events.filter(
      (event) => vietnamInput(event.startAt).format(SCHEDULE_UI.DATE_PATTERN) === date,
    );
    return { day, date, events };
  });

  return (
    <div className={`scms-schedule-calendar-view ${compact ? 'scms-calendar--compact' : ''}`}>
      <ScheduleToolbar calendar={calendar} kind={kind} />
      {calendar.query.isError ? (
        <Alert
          showIcon
          type="error"
          title="Không tải được lịch"
          description={calendar.query.error.message}
          action={<Button onClick={() => calendar.query.refetch()}>Thử lại</Button>}
        />
      ) : (
        <Spin spinning={calendar.query.isFetching}>
          {calendar.query.isSuccess && !calendar.events.length ? (
            <Empty description="Không có buổi học trong khoảng thời gian này">
              {kind === 'own' && (
                <Link to={ROUTES.OPEN_CLASSES}>
                  <Button type="primary">Xem lớp đang mở</Button>
                </Link>
              )}
            </Empty>
          ) : (
            <div
              className="scms-calendar-scroll"
              role="region"
              aria-label="Lịch các buổi học"
              tabIndex={0}
            >
              <div
                className={calendar.mode === 'week' ? 'scms-week-grid' : 'scms-day-grid'}
                style={{
                  '--scms-calendar-rows': Math.max(1, ...days.map(({ events }) => events.length)) + 1,
                }}
              >
                {days.map(({ day, date, events }) => (
                  <ScheduleDay key={date} kind={kind} day={day} events={events} />
                ))}
              </div>
            </div>
          )}
        </Spin>
      )}
    </div>
  );
}
