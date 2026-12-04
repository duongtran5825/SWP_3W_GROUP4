import { Select, Space } from 'antd';
import { SearchInput } from '@/components/common/SearchInput';
import { USER_STATUS_META } from '@/constants';

const FILTER_WIDTH = 220;

/**
 * Thanh lọc của bảng tài khoản. Gọi onChange({ search?, roleId?, status? }) -> useTableQuery.setFilters.
 * @param {{ roleOptions: { value: number, label: string }[], onChange: (filters: object) => void }} props
 */
export function UserFilters({ roleOptions, onChange }) {
  return (
    <Space wrap>
      <SearchInput
        allowClear
        placeholder="Tìm theo tên, email, SĐT"
        style={{ width: FILTER_WIDTH }}
        onSearch={(search) => onChange({ search: search || undefined })}
      />
      <Select
        allowClear
        placeholder="Lọc theo vai trò"
        style={{ width: FILTER_WIDTH }}
        options={roleOptions}
        onChange={(roleId) => onChange({ roleId })}
      />
      <Select
        allowClear
        placeholder="Lọc trạng thái"
        style={{ width: FILTER_WIDTH }}
        options={Object.entries(USER_STATUS_META).map(([value, meta]) => ({
          value,
          label: meta.label,
        }))}
        onChange={(status) => onChange({ status })}
      />
    </Space>
  );
}
