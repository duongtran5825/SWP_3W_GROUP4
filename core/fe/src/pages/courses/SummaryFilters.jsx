import { FilterOutlined } from '@ant-design/icons';
import { Select } from 'antd';
import { SearchInput } from '@/components/common/SearchInput';
import { SUMMARY_LABELS } from '@/constants/courses';

export function SummaryFilters({ table, total }) {
  return (
    <header className="scms-summaries-toolbar">
      <h3>
        Danh sách lớp
        {Number.isFinite(total) && <span aria-live="polite">{total}</span>}
      </h3>
      <SearchInput
        aria-label="Tìm tổng kết"
        placeholder="Tìm theo tên khóa học"
        onSearch={(q) => table.setFilters({ q: q.trim() })}
      />
      <Select
        aria-label="Trạng thái tổng kết"
        placeholder="Tất cả trạng thái"
        prefix={<FilterOutlined aria-hidden="true" />}
        allowClear
        options={Object.entries(SUMMARY_LABELS).map(([value, label]) => ({ value, label }))}
        onChange={(status) => table.setFilters({ status })}
      />
    </header>
  );
}
