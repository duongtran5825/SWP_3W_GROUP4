import { Alert, Button, Flex, Select } from 'antd';

const categories = [
  { key: 'roomId', label: 'Phòng', source: 'rooms', name: 'name' },
  { key: 'coachId', label: 'HLV', source: 'coaches', name: 'fullName' },
  { key: 'subjectId', label: 'Bộ môn', source: 'subjects', name: 'name' },
];

/** Bộ lọc lịch trung tâm dùng danh mục lớp trả về từ máy chủ. */
export function CenterScheduleFilters({ query, filters, onChange }) {
  if (query.isError)
    return (
      <Alert
        type="warning"
        showIcon
        title="Không tải được bộ lọc lịch"
        action={<Button onClick={() => query.refetch()}>Thử lại</Button>}
      />
    );

  const data = query.data?.data;
  return (
    <Flex gap="small" wrap>
      {categories.map(({ key, label, source, name }) => (
        <Select
          key={key}
          className="scms-calendar-source"
          aria-label={`Lọc lịch theo ${label}`}
          placeholder={label}
          value={filters[key]}
          onChange={(value) => onChange((current) => ({ ...current, [key]: value }))}
          allowClear
          showSearch={{ optionFilterProp: 'label' }}
          loading={query.isFetching}
          options={data?.[source]?.map((item) => ({ value: item.id, label: item[name] })) ?? []}
        />
      ))}
    </Flex>
  );
}
