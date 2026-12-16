import { CalendarOutlined, StarFilled } from '@ant-design/icons';
import { Flex, Select, Tag } from 'antd';

function SummaryTags({ rowCount, hasRatings, average }) {
  return (
    <Flex align="center" gap={8} wrap>
      <Tag
        color="blue"
        icon={<CalendarOutlined />}
        style={{ fontSize: 13, padding: '4px 10px', borderRadius: 12, margin: 0, fontWeight: 500 }}
      >
        {rowCount} buổi có nhận xét
      </Tag>
      {hasRatings && (
        <Tag
          color="blue"
          icon={<StarFilled />}
          style={{
            fontSize: 13,
            padding: '4px 10px',
            borderRadius: 12,
            margin: 0,
            fontWeight: 600,
          }}
        >
          Điểm trung bình: {average.toFixed(1)}/5.0
        </Tag>
      )}
    </Flex>
  );
}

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
    <Flex align="center" justify="space-between" wrap gap={12}>
      {teaching && (
        <Select
          style={{ width: 280 }}
          allowClear
          placeholder="Tất cả học viên"
          value={selected}
          onChange={onSelect}
          options={people.map(([value, label]) => ({ value, label }))}
        />
      )}
      <div style={{ marginInlineStart: teaching ? 'auto' : undefined }}>
        <SummaryTags rowCount={rowCount} hasRatings={hasRatings} average={average} />
      </div>
    </Flex>
  );
}
