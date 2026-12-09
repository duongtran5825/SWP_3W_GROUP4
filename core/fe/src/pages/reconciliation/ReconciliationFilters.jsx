import { ReloadOutlined } from '@ant-design/icons';
import { Button, Select, Space } from 'antd';
import {
  RECONCILIATION_REASON_OPTIONS,
  RECONCILIATION_STATUS_OPTIONS,
} from '@/utils/reconciliation';

const SELECT_WIDTH = 200;
const OVERDUE_WIDTH = 170;

const OVERDUE_OPTIONS = [{ value: 'true', label: 'Chỉ phiếu quá hạn' }];

/** Thanh lọc hàng chờ đối soát theo trạng thái, lý do và hạn xử lý (Màn S29). */
export function ReconciliationFilters({ onChange, onRefresh, loading }) {
  return (
    <Space wrap>
      <Select
        allowClear
        placeholder="Trạng thái (mặc định: Đang xử lý)"
        style={{ width: SELECT_WIDTH }}
        options={RECONCILIATION_STATUS_OPTIONS}
        onChange={(status) => onChange({ status })}
      />
      <Select
        allowClear
        placeholder="Lọc theo lý do"
        style={{ width: SELECT_WIDTH }}
        options={RECONCILIATION_REASON_OPTIONS}
        onChange={(reason) => onChange({ reason })}
      />
      <Select
        allowClear
        placeholder="Lọc quá hạn"
        style={{ width: OVERDUE_WIDTH }}
        options={OVERDUE_OPTIONS}
        onChange={(overdue) => onChange({ overdue })}
      />
      <Button icon={<ReloadOutlined />} onClick={onRefresh} loading={loading}>
        Làm mới
      </Button>
    </Space>
  );
}
