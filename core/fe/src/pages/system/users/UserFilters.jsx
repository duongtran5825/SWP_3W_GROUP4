import { Select } from 'antd';
import { USER_STATUS_META } from '@/constants';
import { SearchInput } from '@/components/common/SearchInput';

/**
 * Thanh loc cua bang tai khoan. Goi onChange({ search?, roleId? }) -> useTableQuery.setFilters.
 * @param {{ roleOptions: { value: number, label: string }[], onChange: (filters: object) => void }} props
 */
export function UserFilters({ roleOptions, onChange }) {
  return (
    <div className="scms-users-filters">
      <SearchInput
        allowClear
        placeholder="Tìm theo tên, email, SĐT"
        onSearch={(search) => onChange({ search: search || undefined })}
      />
      <Select
        allowClear
        placeholder="Lọc theo vai trò"
        aria-label="Lọc theo vai trò"
        options={roleOptions}
        onChange={(roleId) => onChange({ roleId })}
      />
      <Select
        allowClear
        placeholder="Lọc trạng thái"
        aria-label="Lọc trạng thái"
        options={Object.entries(USER_STATUS_META).map(([value, meta]) => ({
          value,
          label: meta.label,
        }))}
        onChange={(status) => onChange({ status })}
      />
    </div>
  );
}
