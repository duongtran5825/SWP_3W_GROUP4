import { useQuery } from '@tanstack/react-query';
import { Alert, Button, Empty, Spin } from 'antd';
import { useState } from 'react';
import { useNavigate } from 'react-router';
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
import { CLASS_READ_PERMISSIONS } from './scheduleNavigation';
import { useScheduleCalendar } from './useScheduleCalendar';
import './calendarExperience.css';
import './scheduleLayout.css';
import './scheduleCalendar.css';

function EmptySchedule({ kind }) {
  const { can } = usePermission();
  const navigate = useNavigate();
  return (
    <Empty
      className="scms-calendar-empty"
      image={Empty.PRESENTED_IMAGE_SIMPLE}
      description="Chưa có buổi học trong khoảng thời gian này"
    >
      {kind === 'own' && can(CLASS_READ_PERMISSIONS) && (
        <Button type="primary" onClick={() => navigate('?tab=open')}>
          Xem lớp đang mở
        </Button>
      )}
    </Empty>
  );
}

function CalendarGrid({ calendar, kind, actions }) {
  const week = calendar.mode === 'week';
  const openDay = (day) => {
    calendar.setDate(day);
    calendar.setMode('day');
  };
  const days = calendar.days.map((day) => {
    const date = day.format(SCHEDULE_UI.DATE_PATTERN);
    const events = calendar.events.filter(
      (event) => vietnamInput(event.startAt).format(SCHEDULE_UI.DATE_PATTERN) === date,
    );
    return { day, date, events };
  });
  // Ưu tiên bề ngang cho ngày có buổi học, vẫn giữ đủ bảy tiêu đề ngày trên desktop.
  const columns = days
    .map(({ events }) => (events.length ? 'minmax(0, 1fr)' : 'minmax(94px, 0.5fr)'))
    .join(' ');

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
          className={week ? 'scms-week-grid' : 'scms-day-grid'}
          style={week ? { '--scms-week-columns': columns } : undefined}
        >
          {days.map(({ day, date, events }) => (
            <ScheduleDay
              key={date}
              kind={kind}
              day={day}
              events={events}
              actions={actions}
              onSelect={week ? openDay : undefined}
            />
          ))}
        </div>
        {calendar.query.isSuccess && !calendar.events.length && <EmptySchedule kind={kind} />}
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
  const session = calendar.events.find((event) => event.id === selected?.id);
  const actions = {
    backState: calendar.backState,
    canAttend: (event) => !own && canAttendSession(event, can, user?.id),
    onAttendance: (event) => setSelected({ id: event.id, type: 'attendance' }),
    onDetail: (event) => setSelected({ id: event.id, type: 'detail' }),
  };

  return (
    <div className="scms-schedule-calendar-view">
      <ScheduleToolbar calendar={calendar} />
      {management && (
        <div className="scms-calendar-filters">
          <CenterScheduleFilters query={catalog} filters={filters} onChange={setFilters} />
        </div>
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
