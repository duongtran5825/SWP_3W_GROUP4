import { useQuery } from '@tanstack/react-query';
import { Alert, Button, Grid, Spin } from 'antd';
import { useState } from 'react';
import { QUERY_KEYS } from '@/constants';
import { SCHEDULE_UI } from '@/constants/schedule';
import { useAuth } from '@/hooks/useAuth';
import { usePermission } from '@/hooks/usePermission';
import { canAttendSession } from '@/pages/attendance/attendanceEditor';
import { SessionAttendanceModal } from '@/pages/attendance/SessionAttendanceModal';
import { getClassFilters } from '@/services/class.service';
import { vietnamInput } from '@/utils/schedule';
import { CenterScheduleFilters } from './CenterScheduleFilters';
import { ScheduleDay } from './ScheduleDay';
import { ScheduleSessionDetail } from './ScheduleSessionDetail';
import { ScheduleToolbar } from './ScheduleToolbar';
import { useScheduleCalendar } from './useScheduleCalendar';
import './calendarExperience.css';
import './scheduleLayout.css';
import './scheduleCalendar.css';

function CalendarGrid({ calendar, kind, actions }) {
  const days = calendar.days.map((day) => {
    const date = day.format(SCHEDULE_UI.DATE_PATTERN);
    const events = calendar.events.filter(
      (event) => vietnamInput(event.startAt).format(SCHEDULE_UI.DATE_PATTERN) === date,
    );
    return { day, date, events };
  });

  if (calendar.query.isError) {
    return (
      <Alert
        showIcon
        type="error"
        title="Không tải được lịch"
        description={calendar.query.error.message}
        action={<Button onClick={() => calendar.query.refetch()}>Thử lại</Button>}
      />
    );
  }

  return (
    <Spin spinning={calendar.query.isPending}>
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
            <ScheduleDay key={date} kind={kind} day={day} events={events} actions={actions} />
          ))}
        </div>
      </div>
    </Spin>
  );
}

/** Lịch ngày/tuần với thao tác theo phạm vi của từng người xem. */
export function ScheduleCalendar({ kind, initial }) {
  const { user } = useAuth();
  const { can } = usePermission();
  const management = kind === 'management';
  const own = kind === 'own';
  const [filters, setFilters] = useState(initial.scheduleFilters ?? {});
  const [selected, setSelected] = useState(null);
  const calendar = useScheduleCalendar(kind, initial, management ? filters : undefined);
  const catalog = useQuery({
    queryKey: [...QUERY_KEYS.CLASSES, 'filters'],
    queryFn: getClassFilters,
    enabled: management,
  });
  const screens = Grid.useBreakpoint();
  const compact = calendar.mode === 'week' && screens.lg;
  const session = calendar.events.find((event) => event.id === selected?.id);
  const actions = {
    backState: calendar.backState,
    canAttend: (event) => !own && canAttendSession(event, can, user?.id),
    onAttendance: (event) => setSelected({ id: event.id, type: 'attendance' }),
    onDetail: (event) => setSelected({ id: event.id, type: 'detail' }),
  };

  return (
    <div className={`scms-schedule-calendar-view ${compact ? 'scms-calendar--compact' : ''}`}>
      <ScheduleToolbar calendar={calendar} kind={kind} />
      {management && (
        <CenterScheduleFilters query={catalog} filters={filters} onChange={setFilters} />
      )}
      <CalendarGrid calendar={calendar} kind={kind} actions={actions} />
      {session && selected.type === 'attendance' ? (
        <SessionAttendanceModal session={session} onClose={() => setSelected(null)} />
      ) : (
        <ScheduleSessionDetail session={session} own={own} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
