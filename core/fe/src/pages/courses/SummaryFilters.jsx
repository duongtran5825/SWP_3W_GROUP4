import { Select, Space } from 'antd';
import { SearchInput } from '@/components/common/SearchInput';
import { SUMMARY_LABELS } from '@/constants/courses';

export function SummaryFilters({ table }) {
  return (
    <Space wrap style={{ marginBottom: 16 }}>
      <SearchInput
        aria-label="Tìm tổng kết"
        placeholder="Tìm tên khóa học"
        allowClear
        onSearch={(q) => table.setFilters({ q })}
      />
      <Select
        aria-label="Trạng thái tổng kết"
        placeholder="Tất cả trạng thái"
        allowClear
        options={Object.entries(SUMMARY_LABELS).map(([value, label]) => ({ value, label }))}
        onChange={(status) => table.setFilters({ status })}
      />
    </Space>
  );
}
