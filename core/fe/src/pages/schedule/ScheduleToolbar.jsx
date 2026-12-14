import { CalendarOutlined, LeftOutlined, RightOutlined } from '@ant-design/icons';
import { Button, DatePicker, Segmented, Switch } from 'antd';
import { DATE_FORMATS } from '@/constants';
import { vietnamInput } from '@/utils/schedule';

/** Khoảng ngày, số buổi đang hiển thị và điều hướng lịch theo giờ Việt Nam. */
export function ScheduleToolbar({ calendar }) {
  const dayMode = calendar.mode === 'day';
  const range = dayMode
    ? `Ngày ${calendar.date.format('DD/MM/YYYY')}`
    : `Tuần ${calendar.days[0].format('DD/MM')} – ${calendar.days.at(-1).format('DD/MM/YYYY')}`;

  return (
    <div className="scms-calendar-toolbar">
      <div className="scms-calendar-heading">
        <CalendarOutlined aria-hidden />
        <div aria-live="polite">
          <h3>{range}</h3>
          <p>
            {calendar.query.isSuccess && (
              <span className="scms-calendar-total">{calendar.events.length} buổi học</span>
            )}
            Giờ Việt Nam
          </p>
        </div>
      </div>
      <div className="scms-calendar-navigation">
        <Button
          aria-label="Trước"
          title={dayMode ? 'Ngày trước' : 'Tuần trước'}
          icon={<LeftOutlined />}
          onClick={() => calendar.move(-1)}
        />
        <DatePicker
          aria-label="Ngày xem lịch"
          format={DATE_FORMATS.DATE}
          value={calendar.date}
          allowClear={false}
          onChange={calendar.setDate}
        />
        <Button
          aria-label="Sau"
          title={dayMode ? 'Ngày sau' : 'Tuần sau'}
          icon={<RightOutlined />}
          onClick={() => calendar.move(1)}
        />
        <Button
          className="scms-calendar-today"
          onClick={() => calendar.setDate(vietnamInput(new Date()))}
        >
          Hôm nay
        </Button>
      </div>
      <div className="scms-calendar-options">
        <label className="scms-calendar-cancelled-toggle">
          <Switch
            aria-label="Hiện lịch đã hủy"
            checked={calendar.showCancelled}
            onChange={calendar.setShowCancelled}
          />
          Hiện lịch đã hủy
        </label>
        <Segmented
          aria-label="Chế độ xem lịch"
          value={calendar.mode}
          onChange={calendar.setMode}
          options={[
            { value: 'day', label: 'Ngày' },
            { value: 'week', label: 'Tuần' },
          ]}
        />
      </div>
    </div>
  );
}
