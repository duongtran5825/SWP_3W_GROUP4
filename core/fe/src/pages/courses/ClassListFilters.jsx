import { FilterOutlined } from '@ant-design/icons';
import { Button, Select } from 'antd';
import { useId, useState } from 'react';
import { SearchInput } from '@/components/common/SearchInput';
import { CLASS_STATUS_META } from '@/constants/classes';

const subjectOptions = (subjects) =>
  subjects?.map(({ id, name }) => ({ value: id, label: name })) ?? [];

const statusOptions = Object.entries(CLASS_STATUS_META).map(([value, { label }]) => ({
  value,
  label,
}));

/** Tìm kiếm được gửi khi người dùng xác nhận để tránh gọi API trên từng phím gõ. */
export function ClassListFilters({ management, query, params, onFilter, extra }) {
  const [open, setOpen] = useState(false);
  const filtersId = useId();
  return (
    <div className="scms-class-search">
      <div className="scms-class-list-toolbar">
        <div className="scms-hub-class-filters">
          <SearchInput
            aria-label="Tên lớp"
            placeholder="Tìm tên lớp"
            onSearch={(value) => onFilter({ search: value.trim() || undefined })}
          />
          <Button
            icon={<FilterOutlined aria-hidden />}
            aria-controls={filtersId}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            type={params.subjectId || params.status ? 'primary' : 'default'}
          >
            Bộ lọc
          </Button>
        </div>
        {extra}
      </div>
      <div className="scms-class-filter-fields" id={filtersId} hidden={!open}>
        <Select
          aria-label="Bộ môn"
          placeholder="Tất cả bộ môn"
          allowClear
          value={params.subjectId}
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
            value={params.status}
            options={statusOptions}
            onChange={(status) => onFilter({ status })}
          />
        )}
      </div>
    </div>
  );
}
