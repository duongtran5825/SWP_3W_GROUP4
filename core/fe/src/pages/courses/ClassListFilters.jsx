import { Select } from 'antd';
import { SearchInput } from '@/components/common/SearchInput';
import { CLASS_STATUS_META } from '@/constants/classes';

const subjectOptions = (subjects) =>
  subjects?.map(({ id, name }) => ({ value: id, label: name })) ?? [];

const statusOptions = Object.entries(CLASS_STATUS_META).map(([value, { label }]) => ({
  value,
  label,
}));

/** Tìm kiếm được gửi khi người dùng xác nhận để tránh gọi API trên từng phím gõ. */
export function ClassListFilters({ management, query, onFilter }) {
  return (
    <div className={`scms-class-filters${management ? ' scms-class-filters--management' : ''}`}>
      <SearchInput
        aria-label="Tên lớp"
        placeholder="Tìm theo tên lớp"
        onSearch={(value) => onFilter({ search: value.trim() || undefined })}
      />
      <Select
        aria-label="Bộ môn"
        placeholder="Tất cả bộ môn"
        allowClear
        loading={query.isPending}
        disabled={query.isError}
        options={subjectOptions(query.data?.data?.subjects)}
        onChange={(subjectId) => onFilter({ subjectId })}
      />
      {management && (
        <Select
          aria-label="Trạng thái lớp"
          placeholder="Tất cả trạng thái"
          allowClear
          options={statusOptions}
          onChange={(status) => onFilter({ status })}
        />
      )}
    </div>
  );
}
