import { CalendarOutlined, StarFilled } from '@ant-design/icons';
import { Flex, Select } from 'antd';
import { SPACING } from '@/theme/theme';

export function ProgressHistoryToolbar({
  teaching,
  people,
  selected,
  onSelect,
  rowCount,
  hasRatings,
  average,
}) {
  return (
    <Flex
      align="center"
      justify="space-between"
      wrap
      gap={SPACING.MD}
      className="scms-progress-toolbar"
    >
      {teaching && (
        <Select
          aria-label="Lọc theo học viên"
          allowClear
          placeholder="Tất cả học viên"
          value={selected}
          onChange={onSelect}
          options={people.map(([value, label]) => ({ value, label }))}
        />
      )}
      <Flex align="center" wrap className="scms-progress-summary">
        <span>
          <CalendarOutlined aria-hidden="true" />
          <strong>{rowCount}</strong> buổi có nhận xét
        </span>
        {hasRatings && (
          <span>
            <StarFilled aria-hidden="true" />
            Điểm trung bình <strong>{average.toFixed(1)}/5</strong>
          </span>
        )}
      </Flex>
    </Flex>
  );
}
