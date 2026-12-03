import { Input, Select, Space } from 'antd';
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
    <Space
      className={`scms-class-filters${management ? ' scms-class-filters--management' : ''}`}
      wrap
    >
      <Input.Search
        aria-label="Tên lớp"
        placeholder="Tìm theo tên lớp"
        allowClear
        onSearch={(value) => onFilter({ search: value.trim() || undefined })}
      />
      <Select
        aria-label="Bộ môn"
        placeholder="Tất cả bộ môn"
        allowClear
        loading={query.isPending}
        disabled={query.isError}
        style={{ minWidth: 184 }}
        options={subjectOptions(query.data?.data?.subjects)}
        onChange={(subjectId) => onFilter({ subjectId })}
      />
      {management && (
        <Select
          aria-label="Trạng thái lớp"
          placeholder="Tất cả trạng thái"
          allowClear
          style={{ minWidth: 184 }}
          options={statusOptions}
          onChange={(status) => onFilter({ status })}
        />
      )}
    </Space>
  );
}
