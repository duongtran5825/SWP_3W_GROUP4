import { ClearOutlined } from '@ant-design/icons';
import { Button, Select } from 'antd';
import dayjs from 'dayjs';
import { ResponsiveRangePicker } from '@/components/common/ResponsiveRangePicker';
import { DATE_FORMATS } from '@/constants';
import { ATTENDANCE_STATUS_META } from './attendanceStatus';

const STATUS_OPTIONS = Object.entries(ATTENDANCE_STATUS_META).map(([value, item]) => ({
  value,
  label: item.label,
}));

/** Bộ lọc khoảng ngày và trạng thái, kèm nút xóa nhanh bộ lọc. */
export function AttendanceFilters({ filters, onChange, onReset, hasFilters }) {
  const range = filters.from && filters.to ? [dayjs(filters.from), dayjs(filters.to)] : null;
  return (
    <div className="scms-attendance-history__filters" role="search" aria-label="Bộ lọc điểm danh">
      <label className="scms-attendance-history__field scms-attendance-history__field--date">
        <span>Khoảng thời gian</span>
        <ResponsiveRangePicker
          aria-label="Khoảng ngày điểm danh"
          value={range}
          format={DATE_FORMATS.DATE}
          placeholder={['Từ ngày', 'Đến ngày']}
          onChange={(dates) =>
            onChange({
              from: dates?.[0]?.format('YYYY-MM-DD'),
              to: dates?.[1]?.format('YYYY-MM-DD'),
            })
          }
        />
      </label>
      <label className="scms-attendance-history__field scms-attendance-history__field--status">
        <span>Trạng thái</span>
        <Select
          allowClear
          aria-label="Trạng thái điểm danh"
          placeholder="Tất cả trạng thái"
          options={STATUS_OPTIONS}
          value={filters.status}
          onChange={(status) => onChange({ status })}
        />
      </label>
      <Button icon={<ClearOutlined aria-hidden />} disabled={!hasFilters} onClick={onReset}>
        Xóa bộ lọc
      </Button>
    </div>
  );
}
