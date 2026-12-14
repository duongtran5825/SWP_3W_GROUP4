import { useState } from 'react';
import { QUERY_KEYS } from '@/constants';
import { ENROLLMENT_STATUS, SCHEDULE_UI, SESSION_STATUS } from '@/constants/schedule';
import { useLiveScheduleQuery } from '@/hooks/useLiveScheduleQuery';
import { getSchedule } from '@/services/dashboard.service';
import { vietnamCalendarDate, vietnamInput, vietnamWeekStart } from '@/utils/schedule';

/** Lịch tuần từ server; lọc ngày và lịch hủy ở client sau khi đã áp dụng RBAC. */
export const useScheduleCalendar = (kind, initial, filters) => {
  const [date, updateDate] = useState(() =>
    vietnamCalendarDate(vietnamInput(initial.scheduleDate ?? initial.scheduleWeek ?? new Date())),
  );
  const setDate = (value) => value && updateDate(vietnamCalendarDate(value));
  const [mode, setMode] = useState(initial.scheduleMode ?? 'week');
  const [showCancelled, setShowCancelled] = useState(initial.showCancelled ?? false);
  const week = vietnamWeekStart(date);
  const weekStart = week.format(SCHEDULE_UI.DATE_PATTERN);
  const query = useLiveScheduleQuery({
    queryKey: [...QUERY_KEYS.SCHEDULE, 'week', kind, weekStart, filters],
    queryFn: () => getSchedule(kind, { weekStart, ...filters }),
  });
  const events = (query.data?.data ?? []).filter(
    (event) =>
      showCancelled ||
      (event.status !== SESSION_STATUS.CANCELLED &&
        event.enrollmentStatus !== ENROLLMENT_STATUS.CANCELLED),
  );
  const days =
    mode === 'day'
      ? [date]
      : Array.from({ length: SCHEDULE_UI.DAYS_PER_WEEK }, (_, index) => week.add(index, 'day'));
  const visibleEvents =
    mode === 'day'
      ? events.filter((event) => vietnamInput(event.startAt).isSame(date, 'day'))
      : events;
  return {
    query,
    events: visibleEvents,
    date,
    setDate,
    mode,
    setMode,
    showCancelled,
    setShowCancelled,
    days,
    backState: {
      scheduleKind: kind,
      scheduleDate: date.toISOString(),
      scheduleMode: mode,
      scheduleFilters: filters,
      showCancelled,
    },
    move: (direction) =>
      updateDate((current) =>
        vietnamCalendarDate(
          current.add(direction * (mode === 'day' ? 1 : SCHEDULE_UI.DAYS_PER_WEEK), 'day'),
        ),
      ),
  };
};
