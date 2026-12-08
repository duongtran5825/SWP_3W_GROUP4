import { Select } from 'antd';
import { SearchInput } from '@/components/common/SearchInput';
import { INVOICE_STATUS_META } from '@/constants';

const SEARCH_MAX_LENGTH = 100;
const STATUS_OPTIONS = Object.entries(INVOICE_STATUS_META).map(([value, { label }]) => ({
  label,
  value,
}));

/** Bộ lọc xếp thành một cột trên màn nhỏ để không đè lên nhau. */
export function InvoiceListFilters({ canReadAll, onSearch, onStatus }) {
  return (
    <div className="scms-invoice-filters">
      <SearchInput
        aria-label="Tìm hóa đơn"
        maxLength={SEARCH_MAX_LENGTH}
        placeholder={canReadAll ? 'Tìm theo mã hoặc hội viên' : 'Tìm theo mã hóa đơn'}
        onSearch={(value) => onSearch(value.trim() || undefined)}
      />
      <Select
        aria-label="Lọc theo trạng thái hóa đơn"
        allowClear
        placeholder="Tất cả trạng thái"
        options={STATUS_OPTIONS}
        onChange={onStatus}
      />
    </div>
  );
}
