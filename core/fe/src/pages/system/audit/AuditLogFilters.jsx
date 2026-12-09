import { ReloadOutlined } from '@ant-design/icons';
import { Button, DatePicker, Select, Space } from 'antd';
import { SearchInput } from '@/components/common/SearchInput';
import { DATE_FORMATS } from '@/constants';
import {
  AUDIT_ACTION_OPTIONS,
  AUDIT_ENTITY_OPTIONS,
  buildAuditDateFilters,
} from '@/utils/auditLog';

const SEARCH_WIDTH = 260;
const SELECT_WIDTH = 180;
const RANGE_WIDTH = 250;

/**
 * Thanh lọc nhật ký thao tác (màn S28): từ khóa, hành động, đối tượng và khoảng thời gian.
 */
export function AuditLogFilters({ onChange, onRefresh, loading }) {
  return (
    <Space wrap>
      <SearchInput
        allowClear
        placeholder="Tìm theo người thao tác, đối tượng, IP"
        style={{ width: SEARCH_WIDTH }}
        onSearch={(search) => onChange({ search: search || undefined })}
      />
      <Select
        allowClear
        placeholder="Lọc hành động"
        style={{ width: SELECT_WIDTH }}
        options={AUDIT_ACTION_OPTIONS}
        onChange={(action) => onChange({ action })}
      />
      <Select
        allowClear
        showSearch
        optionFilterProp="label"
        placeholder="Lọc đối tượng"
        style={{ width: SELECT_WIDTH }}
        options={AUDIT_ENTITY_OPTIONS}
        onChange={(entity) => onChange({ entity })}
      />
      <DatePicker.RangePicker
        format={DATE_FORMATS.DATE}
        placeholder={['Từ ngày', 'Đến ngày']}
        style={{ width: RANGE_WIDTH }}
        onChange={(range) => onChange(buildAuditDateFilters(range))}
      />
      <Button icon={<ReloadOutlined />} onClick={onRefresh} loading={loading}>
        Làm mới
      </Button>
    </Space>
  );
}
